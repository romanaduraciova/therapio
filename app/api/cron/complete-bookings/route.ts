import { bookingTags } from '@/modules/booking/tags';
import { completeEndedBookings } from '@/server/bookings/maintenance';
import { revalidateTag } from 'next/cache';
import { type NextRequest } from 'next/server';

export const GET = async (request: NextRequest) => {
	const secret = process.env.CRON_SECRET;

	if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
		return Response.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const completed = await completeEndedBookings(new Date());

	if (completed.length > 0) {
		revalidateTag(bookingTags.bookings, 'max');

		for (const clientId of new Set(completed.map(row => row.clientId))) {
			revalidateTag(bookingTags.clientBookings(clientId), 'max');
		}
	}

	return Response.json({ completed: completed.length });
};
