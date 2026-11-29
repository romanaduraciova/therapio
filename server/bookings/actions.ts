'use server';

import { db } from '@/db';
import { booking } from '@/db/schema/booking';
import { user as userTable } from '@/db/schema/user';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import {
	type BookingActionResult,
	type BookingClientInput,
	type BookingIdInput,
	type CreateBookingForClientInput,
	type CreateBookingForClientResult,
	type CreateBookingInput,
	type CreateBookingResult,
	type RescheduleBookingInput,
	bookingIdSchema,
	createBookingForClientSchema,
	createBookingSchema,
	rescheduleBookingSchema
} from '@/modules/booking/schema';
import { findBookableSlot } from '@/modules/booking/slots';
import { bookingTags } from '@/modules/booking/tags';
import {
	getActiveBookingType,
	getAvailabilityWindows
} from '@/server/bookings/queries';
import { getCurrentUser } from '@/server/session';
import { and, eq, inArray } from 'drizzle-orm';
import { updateTag } from 'next/cache';

const MINUTE_MS = 60_000;

const isDatabaseBusy = (error: unknown): boolean => {
	if (!(error instanceof Error)) {
		return false;
	}

	const code = 'code' in error ? String(error.code) : '';

	return (
		code.startsWith('SQLITE_BUSY') ||
		error.message.includes('database is locked') ||
		isDatabaseBusy(error.cause)
	);
};

const ACTIVE_STATUSES = ['pending', 'confirmed'] as const;

const videoUrlFor = (bookingId: string) =>
	`https://meet.jit.si/therapio-${bookingId}`;

const refreshBookingCaches = (clientId: string) => {
	updateTag(bookingTags.bookings);
	updateTag(bookingTags.clientBookings(clientId));
};

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const authorizeTherapist = async () => {
	const current = await getCurrentUser();

	if (!current) {
		return 'UNAUTHORIZED' as const;
	}

	return current.role === 'therapist' ? null : ('FORBIDDEN' as const);
};

const resolveClient = async (
	tx: Transaction,
	client: BookingClientInput
): Promise<{ id: string } | 'CLIENT_NOT_FOUND' | 'EMAIL_TAKEN'> => {
	if (client.kind === 'existing') {
		const [found] = await tx
			.select({ id: userTable.id })
			.from(userTable)
			.where(
				and(eq(userTable.id, client.clientId), eq(userTable.role, 'client'))
			)
			.limit(1);

		return found ?? 'CLIENT_NOT_FOUND';
	}

	const [existing] = await tx
		.select({ id: userTable.id, role: userTable.role })
		.from(userTable)
		.where(eq(userTable.email, client.email))
		.limit(1);

	if (existing) {
		return existing.role === 'client' ? { id: existing.id } : 'EMAIL_TAKEN';
	}

	const [created] = await tx
		.insert(userTable)
		.values({
			name: client.name,
			email: client.email,
			phone: client.phone ?? null,
			role: 'client'
		})
		.returning({ id: userTable.id });

	return created;
};

const findBooking = async (bookingId: string) =>
	await db.query.booking.findFirst({
		where: eq(booking.id, bookingId),
		columns: {
			id: true,
			clientId: true,
			startsAt: true,
			endsAt: true,
			format: true
		}
	});

export const createBookingAction = async (
	input: CreateBookingInput
): Promise<CreateBookingResult> => {
	const user = await getCurrentUser();

	if (!user) {
		return { ok: false, error: 'UNAUTHORIZED' };
	}

	if (user.role === 'therapist') {
		return { ok: false, error: 'FORBIDDEN' };
	}

	const parsed = createBookingSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { typeId, startsAt, format } = parsed.data;

	const type = await getActiveBookingType(typeId);

	if (!type) {
		return { ok: false, error: 'SESSION_TYPE_NOT_FOUND' };
	}

	const endsAt = new Date(startsAt.getTime() + type.durationMin * MINUTE_MS);

	const result = await db
		.transaction(async (tx): Promise<CreateBookingResult> => {
			const windows = await getAvailabilityWindows(startsAt, endsAt, tx);
			const slot = findBookableSlot({
				windows,
				durationMin: type.durationMin,
				startsAt,
				now: new Date()
			});

			if (!slot) {
				return { ok: false, error: 'SLOT_UNAVAILABLE' };
			}

			const [created] = await tx
				.insert(booking)
				.values({
					clientId: user.id,
					bookingTypeId: type.id,
					availabilityBlockId: slot.blockId,
					startsAt: slot.startsAt,
					endsAt: slot.endsAt,
					format,
					status: 'pending',
					priceCzk: type.priceCzk,
					createdAt: new Date()
				})
				.returning({ id: booking.id });

			return { ok: true, bookingId: created.id };
		})
		.catch((error: unknown): CreateBookingResult => {
			if (isDatabaseBusy(error)) {
				return { ok: false, error: 'TRY_AGAIN' };
			}

			throw error;
		});

	if (result.ok) {
		refreshBookingCaches(user.id);
	}

	return result;
};

export const confirmBookingAction = async (
	input: BookingIdInput
): Promise<BookingActionResult> => {
	const user = await getCurrentUser();

	if (!user) {
		return { ok: false, error: 'UNAUTHORIZED' };
	}

	if (user.role !== 'therapist') {
		return { ok: false, error: 'FORBIDDEN' };
	}

	const parsed = bookingIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const found = await findBooking(parsed.data.bookingId);

	if (!found) {
		return { ok: false, error: 'BOOKING_NOT_FOUND' };
	}

	const updated = await db
		.update(booking)
		.set({
			status: 'confirmed',
			videoUrl: found.format === 'online' ? videoUrlFor(found.id) : null
		})
		.where(and(eq(booking.id, found.id), eq(booking.status, 'pending')))
		.returning({ id: booking.id });

	if (updated.length === 0) {
		return { ok: false, error: 'INVALID_STATUS' };
	}

	refreshBookingCaches(found.clientId);

	return { ok: true };
};

export const cancelBookingAction = async (
	input: BookingIdInput
): Promise<BookingActionResult> => {
	const user = await getCurrentUser();

	if (!user) {
		return { ok: false, error: 'UNAUTHORIZED' };
	}

	const parsed = bookingIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const found = await findBooking(parsed.data.bookingId);
	const isTherapist = user.role === 'therapist';

	if (!found || (!isTherapist && found.clientId !== user.id)) {
		return { ok: false, error: 'BOOKING_NOT_FOUND' };
	}

	const deadline =
		found.startsAt.getTime() - CLIENT_CANCEL_DEADLINE_HOURS * 60 * MINUTE_MS;

	if (!isTherapist && Date.now() > deadline) {
		return { ok: false, error: 'TOO_LATE_TO_CANCEL' };
	}

	const updated = await db
		.update(booking)
		.set({
			status: 'cancelled',
			cancelledBy: isTherapist ? 'therapist' : 'client',
			cancelledAt: new Date()
		})
		.where(
			and(eq(booking.id, found.id), inArray(booking.status, ACTIVE_STATUSES))
		)
		.returning({ id: booking.id });

	if (updated.length === 0) {
		return { ok: false, error: 'INVALID_STATUS' };
	}

	refreshBookingCaches(found.clientId);

	return { ok: true };
};

export const createBookingForClientAction = async (
	input: CreateBookingForClientInput
): Promise<CreateBookingForClientResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = createBookingForClientSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { typeId, startsAt, format, client } = parsed.data;

	const type = await getActiveBookingType(typeId);

	if (!type) {
		return { ok: false, error: 'SESSION_TYPE_NOT_FOUND' };
	}

	const endsAt = new Date(startsAt.getTime() + type.durationMin * MINUTE_MS);

	const result = await db
		.transaction(async (tx): Promise<CreateBookingForClientResult> => {
			const slot = findBookableSlot({
				windows: await getAvailabilityWindows(startsAt, endsAt, tx),
				durationMin: type.durationMin,
				startsAt,
				now: new Date(),
				leadTimeMs: 0
			});

			if (!slot) {
				return { ok: false, error: 'SLOT_UNAVAILABLE' };
			}

			const resolved = await resolveClient(tx, client);

			if (typeof resolved === 'string') {
				return { ok: false, error: resolved };
			}

			const bookingId = crypto.randomUUID();

			await tx.insert(booking).values({
				id: bookingId,
				clientId: resolved.id,
				bookingTypeId: type.id,
				availabilityBlockId: slot.blockId,
				startsAt: slot.startsAt,
				endsAt: slot.endsAt,
				format,
				status: 'confirmed',
				videoUrl: format === 'online' ? videoUrlFor(bookingId) : null,
				priceCzk: type.priceCzk,
				createdAt: new Date()
			});

			return { ok: true, bookingId, clientId: resolved.id };
		})
		.catch((error: unknown): CreateBookingForClientResult => {
			if (isDatabaseBusy(error)) {
				return { ok: false, error: 'TRY_AGAIN' };
			}

			throw error;
		});

	if (result.ok) {
		refreshBookingCaches(result.clientId);
	}

	return result;
};

export const rescheduleBookingAction = async (
	input: RescheduleBookingInput
): Promise<BookingActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = rescheduleBookingSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { bookingId, startsAt } = parsed.data;

	const found = await db.query.booking.findFirst({
		where: eq(booking.id, bookingId),
		columns: { id: true, clientId: true, status: true },
		with: { bookingType: { columns: { durationMin: true } } }
	});

	if (!found) {
		return { ok: false, error: 'BOOKING_NOT_FOUND' };
	}

	if (!ACTIVE_STATUSES.some(active => active === found.status)) {
		return { ok: false, error: 'INVALID_STATUS' };
	}

	const { durationMin } = found.bookingType;
	const endsAt = new Date(startsAt.getTime() + durationMin * MINUTE_MS);

	const result = await db
		.transaction(async (tx): Promise<BookingActionResult> => {
			const windows = await getAvailabilityWindows(startsAt, endsAt, tx);
			const slot = findBookableSlot({
				windows: windows.map(window => ({
					...window,
					bookings: window.bookings.filter(other => other.id !== bookingId)
				})),
				durationMin,
				startsAt,
				now: new Date(),
				leadTimeMs: 0
			});

			if (!slot) {
				return { ok: false, error: 'SLOT_UNAVAILABLE' };
			}

			const updated = await tx
				.update(booking)
				.set({
					startsAt: slot.startsAt,
					endsAt: slot.endsAt,
					availabilityBlockId: slot.blockId
				})
				.where(
					and(
						eq(booking.id, bookingId),
						inArray(booking.status, ACTIVE_STATUSES)
					)
				)
				.returning({ id: booking.id });

			return updated.length > 0
				? { ok: true }
				: { ok: false, error: 'INVALID_STATUS' };
		})
		.catch((error: unknown): BookingActionResult => {
			if (isDatabaseBusy(error)) {
				return { ok: false, error: 'TRY_AGAIN' };
			}

			throw error;
		});

	if (result.ok) {
		refreshBookingCaches(found.clientId);
	}

	return result;
};

export const completeBookingAction = async (
	input: BookingIdInput
): Promise<BookingActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = bookingIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const found = await findBooking(parsed.data.bookingId);

	if (!found) {
		return { ok: false, error: 'BOOKING_NOT_FOUND' };
	}

	if (found.endsAt > new Date()) {
		return { ok: false, error: 'SESSION_NOT_FINISHED' };
	}

	const updated = await db
		.update(booking)
		.set({ status: 'completed' })
		.where(and(eq(booking.id, found.id), eq(booking.status, 'confirmed')))
		.returning({ id: booking.id });

	if (updated.length === 0) {
		return { ok: false, error: 'INVALID_STATUS' };
	}

	refreshBookingCaches(found.clientId);

	return { ok: true };
};
