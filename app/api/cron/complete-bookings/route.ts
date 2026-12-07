import { bookingTags } from '@/modules/booking/tags';
import {
	completeEndedBookings,
	expireUnconfirmedBookings
} from '@/server/bookings/maintenance';
import { revalidateTag } from 'next/cache';
import { type NextRequest } from 'next/server';

export const GET = async (request: NextRequest) => {
	const secret = process.env.CRON_SECRET;

	if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
		return Response.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const now = new Date();
	const completed = await completeEndedBookings(now);
	const expired = await expireUnconfirmedBookings(now);
	const changed = [...completed, ...expired];

	if (changed.length > 0) {
		revalidateTag(bookingTags.bookings, 'max');

		for (const clientId of new Set(changed.map(row => row.clientId))) {
			revalidateTag(bookingTags.clientBookings(clientId), 'max');
		}
	}

	return Response.json({
		completed: completed.length,
		expired: expired.length
	});
};
