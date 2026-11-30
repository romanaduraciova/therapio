import 'server-only';
import { db } from '@/db';
import { booking } from '@/db/schema/booking';
import { and, eq, lte } from 'drizzle-orm';

export const completeEndedBookings = async (now: Date) =>
	await db
		.update(booking)
		.set({ status: 'completed' })
		.where(and(eq(booking.status, 'confirmed'), lte(booking.endsAt, now)))
		.returning({ id: booking.id, clientId: booking.clientId });
