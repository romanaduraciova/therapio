export type CalendarEvent = {
	uid: string;
	startsAt: Date;
	endsAt: Date;
	summary: string;
	description?: string;
	location?: string;
	url?: string;
};

type CalendarInput = {
	name: string;
	events: CalendarEvent[];
	now: Date;
};

const MAX_LINE_OCTETS = 75;

const encoder = new TextEncoder();

export const toIcsDateTime = (date: Date) =>
	date
		.toISOString()
		.replaceAll(/[-:]/g, '')
		.replace(/\.\d{3}/, '');

export const escapeIcsText = (value: string) =>
	value
		.replaceAll('\\', '\\\\')
		.replaceAll(';', '\\;')
		.replaceAll(',', '\\,')
		.replaceAll(/\r\n|[\r\n]/g, '\\n');

export const foldIcsLine = (line: string) => {
	const parts: string[] = [];
	let current = '';
	let currentOctets = 0;

	for (const char of line) {
		const octets = encoder.encode(char).length;
		const limit = parts.length === 0 ? MAX_LINE_OCTETS : MAX_LINE_OCTETS - 1;

		if (currentOctets + octets > limit) {
			parts.push(current);
			current = '';
			currentOctets = 0;
		}

		current += char;
		currentOctets += octets;
	}

	parts.push(current);

	return parts.join('\r\n ');
};

const textProperty = (name: string, value: string | undefined) =>
	value === undefined ? [] : [`${name}:${escapeIcsText(value)}`];

const eventLines = (event: CalendarEvent, stamp: string) => [
	'BEGIN:VEVENT',
	`UID:${event.uid}`,
	`DTSTAMP:${stamp}`,
	`DTSTART:${toIcsDateTime(event.startsAt)}`,
	`DTEND:${toIcsDateTime(event.endsAt)}`,
	...textProperty('SUMMARY', event.summary),
	...textProperty('DESCRIPTION', event.description),
	...textProperty('LOCATION', event.location),
	...(event.url === undefined ? [] : [`URL:${event.url}`]),
	'STATUS:CONFIRMED',
	'END:VEVENT'
];

export const buildCalendar = ({ name, events, now }: CalendarInput) => {
	const stamp = toIcsDateTime(now);
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//Therapio//Calendar feed//CS',
		'CALSCALE:GREGORIAN',
		'METHOD:PUBLISH',
		`X-WR-CALNAME:${escapeIcsText(name)}`,
		'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
		'X-PUBLISHED-TTL:PT1H',
		...events.flatMap(event => eventLines(event, stamp)),
		'END:VCALENDAR'
	];

	return `${lines.map(foldIcsLine).join('\r\n')}\r\n`;
};
