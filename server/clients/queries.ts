import 'server-only';
import { db } from '@/db';
import { account, booking, user } from '@/db/schema';
import { withEffectiveStatus } from '@/modules/booking/status';
import { bookingTags } from '@/modules/booking/tags';
import { clientTags } from '@/modules/client/tags';
import { and, count, eq, lte, max, ne, sql } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { connection } from 'next/server';

export const getClients = async () => {
	await connection();
	const now = new Date();

	return await db
		.select({
			id: user.id,
			name: user.name,
			email: user.email,
			phone: user.phone,
			hasAccount: sql<boolean>`exists (
			  select 1 from ${account} where ${account.userId} = ${user.id}
			)`.mapWith(Boolean),
			bookingCount: count(booking.id),
			lastBooking: max(booking.startsAt)
		})
		.from(user)
		.leftJoin(
			booking,
			and(
				eq(booking.clientId, user.id),
				ne(booking.status, 'cancelled'),
				lte(booking.startsAt, now)
			)
		)
		.where(eq(user.role, 'client'))
		.groupBy(user.id)
		.orderBy(user.name);
};

export type AdminClients = Awaited<ReturnType<typeof getClients>>;

const findClientDetails = async (id: string) => {
	'use cache';
	cacheTag(
		clientTags.client(id),
		bookingTags.bookings,
		bookingTags.clientBookings(id)
	);
	cacheLife('max');

	return await db.query.user.findFirst({
		columns: { id: true, name: true, email: true, phone: true },
		where: (user, { and, eq }) => and(eq(user.id, id), eq(user.role, 'client')),
		with: {
			bookings: {
				columns: {
					id: true,
					startsAt: true,
					endsAt: true,
					format: true,
					status: true,
					priceCzk: true
				},
				with: {
					bookingType: {
						columns: { name: true }
					}
				},
				orderBy: (booking, { desc }) => [desc(booking.startsAt)]
			},
			clientNotes: {
				columns: {
					clientId: false
				},
				orderBy: (clientNote, { desc }) => [desc(clientNote.noteDate)]
			}
		}
	});
};

export const getClientDetails = async (id: string) => {
	await connection();
	const client = await findClientDetails(id);

	if (!client) {
		return null;
	}

	const now = new Date();

	return {
		...client,
		bookings: client.bookings.map(row => withEffectiveStatus(row, now))
	};
};

export type ClientDetails = NonNullable<
	Awaited<ReturnType<typeof getClientDetails>>
>;
