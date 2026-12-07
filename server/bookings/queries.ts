import 'server-only';
import { db } from '@/db';
import { parseDateKey } from '@/lib/datetime';
import { type AvailabilityQuery } from '@/modules/booking/schema';
import { withEffectiveStatus } from '@/modules/booking/status';
import { bookingTags } from '@/modules/booking/tags';
import { getCurrentUser, requireRole } from '@/server/session';
import { cacheLife, cacheTag } from 'next/cache';

export type DbExecutor = Pick<typeof db, 'query'>;

export const getActiveBookingType = async (id: string) =>
	await db.query.bookingType.findFirst({
		where: (type, { and, eq }) => and(eq(type.id, id), eq(type.active, true))
	});

export const getBookingType = async (id: string) =>
	await db.query.bookingType.findFirst({
		where: (type, { eq }) => eq(type.id, id)
	});

export const getActiveBookingTypes = async () => {
	'use cache';
	cacheTag(bookingTags.bookingTypes);
	cacheLife('max');

	return await db.query.bookingType.findMany({
		where: (type, { eq }) => eq(type.active, true),
		columns: { id: true, name: true, durationMin: true, priceCzk: true },
		orderBy: (type, { asc }) => [asc(type.priceCzk)]
	});
};

export const getAvailabilityWindows = async (
	from: Date,
	to: Date,
	executor: DbExecutor = db
) =>
	await executor.query.availabilityBlock.findMany({
		where: (block, { and, lt, gt }) =>
			and(lt(block.startsAt, to), gt(block.endsAt, from)),
		with: {
			bookings: {
				where: (booking, { ne }) => ne(booking.status, 'cancelled'),
				columns: { id: true, startsAt: true, endsAt: true }
			}
		},
		orderBy: (block, { asc }) => [asc(block.startsAt)]
	});

const getAvailabilityWithBookings = async (from: Date, to: Date) => {
	'use cache';
	cacheTag(bookingTags.bookings, bookingTags.availability);
	cacheLife('max');

	return await db.query.availabilityBlock.findMany({
		where: (block, { and, lt, gt }) =>
			and(lt(block.startsAt, to), gt(block.endsAt, from)),
		with: {
			bookings: {
				columns: {
					id: true,
					startsAt: true,
					endsAt: true,
					status: true,
					format: true,
					videoUrl: true
				},
				with: {
					client: { columns: { id: true, name: true } },
					bookingType: { columns: { id: true, name: true } }
				},
				orderBy: (booking, { asc }) => [asc(booking.startsAt)]
			}
		},
		orderBy: (block, { asc }) => [asc(block.startsAt)]
	});
};

const findPendingBookings = async () => {
	'use cache';
	cacheTag(bookingTags.bookings);
	cacheLife('max');

	return await db.query.booking.findMany({
		where: (booking, { eq }) => eq(booking.status, 'pending'),
		columns: { id: true, startsAt: true, format: true },
		with: {
			client: { columns: { id: true, name: true } },
			bookingType: { columns: { name: true } }
		},
		orderBy: (booking, { asc }) => [asc(booking.startsAt)]
	});
};

export const getPendingBookings = async () => {
	await requireRole('therapist');
	const bookings = await findPendingBookings();
	const now = new Date();

	return bookings.filter(booking => booking.startsAt > now);
};

const getClientBookings = async (clientId: string) => {
	'use cache';
	cacheTag(bookingTags.clientBookings(clientId));
	cacheLife('max');

	return await db.query.booking.findMany({
		where: (booking, { eq }) => eq(booking.clientId, clientId),
		columns: {
			id: true,
			startsAt: true,
			endsAt: true,
			status: true,
			format: true,
			videoUrl: true,
			priceCzk: true
		},
		with: {
			bookingType: { columns: { id: true, name: true } }
		},
		orderBy: (booking, { desc }) => [desc(booking.startsAt)]
	});
};

export const getTherapistSchedule = async ({ from, to }: AvailabilityQuery) => {
	const user = await getCurrentUser();

	if (user?.role !== 'therapist') {
		return null;
	}

	const blocks = await getAvailabilityWithBookings(
		parseDateKey(from),
		parseDateKey(to)
	);
	const now = new Date();

	return blocks.map(block => ({
		...block,
		hasBookings: block.bookings.length > 0,
		bookings: block.bookings.map(row => withEffectiveStatus(row, now))
	}));
};

export type TherapistSchedule = NonNullable<
	Awaited<ReturnType<typeof getTherapistSchedule>>
>;

export const getMyBookings = async () => {
	const user = await getCurrentUser();

	if (!user) {
		return null;
	}

	const bookings = await getClientBookings(user.id);
	const now = new Date();

	return bookings.map(row => withEffectiveStatus(row, now));
};

export type MyBookings = NonNullable<Awaited<ReturnType<typeof getMyBookings>>>;

const findAllBookings = async () => {
	'use cache';
	cacheTag(bookingTags.bookings);
	cacheLife('max');

	return await db.query.booking.findMany({
		columns: {
			id: true,
			startsAt: true,
			endsAt: true,
			format: true,
			status: true,
			videoUrl: true,
			priceCzk: true
		},
		with: {
			client: {
				columns: { id: true, name: true },
				with: { accounts: { columns: { id: true }, limit: 1 } }
			},
			bookingType: { columns: { id: true, name: true } }
		},
		orderBy: (booking, { asc }) => [asc(booking.startsAt)]
	});
};

export const getAdminBookings = async () => {
	await requireRole('therapist');
	const bookings = await findAllBookings();
	const now = new Date();

	return bookings.map(({ client: { accounts, ...client }, ...row }) =>
		withEffectiveStatus(
			{ ...row, client: { ...client, hasAccount: accounts.length > 0 } },
			now
		)
	);
};

export type AdminBookings = Awaited<ReturnType<typeof getAdminBookings>>;
