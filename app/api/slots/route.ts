import { monthRange } from '@/lib/datetime';
import { freeSlotsQuerySchema } from '@/modules/booking/schema';
import { generateSlots, groupSlotsByDay } from '@/modules/booking/slots';
import {
	getActiveBookingType,
	getAvailabilityWindows
} from '@/server/bookings/queries';
import { getCurrentUser } from '@/server/session';
import { type NextRequest } from 'next/server';

export const GET = async (request: NextRequest) => {
	const query = freeSlotsQuerySchema.safeParse(
		Object.fromEntries(request.nextUrl.searchParams)
	);

	if (!query.success) {
		return Response.json({ error: query.error.issues }, { status: 400 });
	}

	const bookingType = await getActiveBookingType(query.data.typeId);

	if (!bookingType) {
		return Response.json({ error: 'Session type not found' }, { status: 404 });
	}

	const { from, to } = monthRange(query.data.month);
	const [windows, user] = await Promise.all([
		getAvailabilityWindows(from, to),
		getCurrentUser()
	]);
	const isTherapist = user?.role === 'therapist';
	const { excludeBookingId } = query.data;

	const slots = generateSlots({
		windows: isTherapist
			? windows.map(window => ({
					...window,
					bookings: window.bookings.filter(
						booking => booking.id !== excludeBookingId
					)
				}))
			: windows,
		durationMin: bookingType.durationMin,
		now: new Date(),
		from,
		to,
		leadTimeMs: isTherapist ? 0 : undefined
	});

	return Response.json({ days: groupSlotsByDay(slots) });
};
