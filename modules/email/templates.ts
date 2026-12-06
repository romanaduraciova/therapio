import { formatDateTime, formatTime } from '@/lib/datetime';

export type Email = {
	subject: string;
	text: string;
};

export type BookingEmailData = {
	clientName: string;
	clientEmail: string;
	typeName: string;
	startsAt: Date;
	endsAt: Date;
	format: 'online' | 'in_person';
	videoUrl: string | null;
};

export type Links = {
	client: string;
	therapist: string;
};

const sessionLines = (booking: BookingEmailData) => [
	`Session: ${booking.typeName}`,
	`When: ${formatDateTime(booking.startsAt)} – ${formatTime(booking.endsAt)} (Prague time)`,
	`Format: ${booking.format === 'online' ? 'Online' : 'In person'}`
];

const lines = (...parts: (string | string[])[]) => parts.flat().join('\n');

export const bookingRequestedClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: 'We received your booking request',
	text: lines(
		`Hi ${booking.clientName},`,
		'',
		'thank you for your booking request. You will get another e-mail once it is confirmed.',
		'',
		sessionLines(booking),
		'',
		`Your bookings: ${links.client}`
	)
});

export const bookingRequestedTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `New booking request from ${booking.clientName}`,
	text: lines(
		`${booking.clientName} (${booking.clientEmail}) requested a session.`,
		'',
		sessionLines(booking),
		'',
		`Confirm or decline it here: ${links.therapist}`
	)
});

export const bookingConfirmedClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Your session on ${formatDateTime(booking.startsAt)} is confirmed`,
	text: lines(
		`Hi ${booking.clientName},`,
		'',
		'your session is confirmed.',
		'',
		sessionLines(booking),
		booking.videoUrl ? `Video call: ${booking.videoUrl}` : [],
		'',
		`Your bookings: ${links.client}`
	)
});

export const bookingCreatedTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Session booked for ${booking.clientName}`,
	text: lines(
		`You booked a session for ${booking.clientName} (${booking.clientEmail}).`,
		'',
		sessionLines(booking),
		booking.videoUrl ? `Video call: ${booking.videoUrl}` : [],
		'',
		`Bookings: ${links.therapist}`
	)
});

export type PreviousTime = {
	startsAt: Date;
	endsAt: Date;
};

const previousTimeLine = (previous: PreviousTime) =>
	`Previously: ${formatDateTime(previous.startsAt)} – ${formatTime(previous.endsAt)}`;

export const bookingRescheduledClientEmail = (
	booking: BookingEmailData,
	links: Links,
	previous: PreviousTime
): Email => ({
	subject: `Your session was moved to ${formatDateTime(booking.startsAt)}`,
	text: lines(
		`Hi ${booking.clientName},`,
		'',
		'your session was moved to a new time.',
		'',
		sessionLines(booking),
		previousTimeLine(previous),
		booking.videoUrl ? `Video call: ${booking.videoUrl}` : [],
		'',
		`Your bookings: ${links.client}`
	)
});

export const bookingRescheduledTherapistEmail = (
	booking: BookingEmailData,
	links: Links,
	previous: PreviousTime
): Email => ({
	subject: `Session with ${booking.clientName} moved to ${formatDateTime(booking.startsAt)}`,
	text: lines(
		`You moved the session with ${booking.clientName} (${booking.clientEmail}).`,
		'',
		sessionLines(booking),
		previousTimeLine(previous),
		'',
		`Bookings: ${links.therapist}`
	)
});

export const bookingCancelledClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Your session on ${formatDateTime(booking.startsAt)} was cancelled`,
	text: lines(
		`Hi ${booking.clientName},`,
		'',
		'unfortunately your therapist had to cancel this session.',
		'',
		sessionLines(booking),
		'',
		`Book another time: ${links.client}`
	)
});

export const bookingCancelledTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `${booking.clientName} cancelled a session`,
	text: lines(
		`${booking.clientName} (${booking.clientEmail}) cancelled this session.`,
		'',
		sessionLines(booking),
		'',
		`Bookings: ${links.therapist}`
	)
});

export const contactMessageEmail = (message: {
	name: string;
	email: string;
	message: string;
}): Email => ({
	subject: `New message from ${message.name}`,
	text: lines(
		`From: ${message.name} <${message.email}>`,
		'',
		message.message,
		'',
		'Reply to this e-mail to answer.'
	)
});
