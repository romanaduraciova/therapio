'use server';

import { db } from '@/db';
import { booking } from '@/db/schema/booking';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import {
	type BookingActionResult,
	type BookingIdInput,
	type CreateBookingInput,
	type CreateBookingResult,
	bookingIdSchema,
	createBookingSchema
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

const findBooking = async (bookingId: string) =>
	await db.query.booking.findFirst({
		where: eq(booking.id, bookingId),
		columns: { id: true, clientId: true, startsAt: true, format: true }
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
