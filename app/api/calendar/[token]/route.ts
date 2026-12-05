import { getCalendarFeed } from '@/server/calendar/feed';

export const GET = async (
	_request: Request,
	{ params }: RouteContext<'/api/calendar/[token]'>
) => {
	const { token } = await params;
	const calendar = await getCalendarFeed(token);

	if (!calendar) {
		return new Response('Not found', { status: 404 });
	}

	return new Response(calendar, {
		headers: {
			'Content-Type': 'text/calendar; charset=utf-8',
			'Content-Disposition': 'inline; filename="therapio.ics"',
			'Cache-Control': 'no-store'
		}
	});
};
