import 'server-only';
import { createHash, timingSafeEqual } from 'node:crypto';

import { db } from '@/db';
import { buildCalendar } from '@/modules/calendar/ics';
import { SETTINGS_ID } from '@/modules/settings/constants';

const sha256 = (value: string) => createHash('sha256').update(value).digest();

const isValidToken = async (token: string) => {
	const row = await db.query.settings.findFirst({
		where: (settings, { eq }) => eq(settings.id, SETTINGS_ID),
		columns: { calendarFeedToken: true }
	});

	if (!row?.calendarFeedToken) {
		return false;
	}

	return timingSafeEqual(sha256(token), sha256(row.calendarFeedToken));
};

export const getCalendarFeed = async (token: string) => {
	if (!(await isValidToken(token))) {
		return null;
	}

	const bookings = await db.query.booking.findMany({
		where: (booking, { inArray }) =>
			inArray(booking.status, ['confirmed', 'completed']),
		columns: {
			id: true,
			startsAt: true,
			endsAt: true,
			format: true,
			videoUrl: true
		},
		with: {
			client: { columns: { name: true } },
			bookingType: { columns: { name: true } }
		},
		orderBy: (booking, { asc }) => [asc(booking.startsAt)]
	});

	return buildCalendar({
		name: 'Therapio sessions',
		now: new Date(),
		events: bookings.map(booking => ({
			uid: `${booking.id}@therapio`,
			startsAt: booking.startsAt,
			endsAt: booking.endsAt,
			summary: `${booking.bookingType.name} – ${booking.client.name}`,
			description:
				booking.format === 'online'
					? `Online session${booking.videoUrl ? `\nVideo call: ${booking.videoUrl}` : ''}`
					: 'In-person session',
			location: booking.format === 'online' ? 'Online' : 'In person',
			url: booking.videoUrl ?? undefined
		}))
	});
};
