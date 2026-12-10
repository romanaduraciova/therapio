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
	`Sezení: ${booking.typeName}`,
	`Kdy: ${formatDateTime(booking.startsAt)} – ${formatTime(booking.endsAt)} (pražský čas)`,
	`Forma: ${booking.format === 'online' ? 'Online' : 'Osobně'}`
];

const lines = (...parts: (string | string[])[]) => parts.flat().join('\n');

export const bookingRequestedClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: 'Vaše žádost o rezervaci byla přijata',
	text: lines(
		'Dobrý den,',
		'',
		'děkujeme za vaši žádost o rezervaci. Jakmile ji terapeutka potvrdí, přijde vám další e-mail.',
		'',
		sessionLines(booking),
		'',
		`Vaše rezervace: ${links.client}`
	)
});

export const bookingRequestedTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Nová žádost o rezervaci – ${booking.clientName}`,
	text: lines(
		`${booking.clientName} (${booking.clientEmail}) žádá o sezení.`,
		'',
		sessionLines(booking),
		'',
		`Potvrdit nebo zamítnout ji můžete zde: ${links.therapist}`
	)
});

export const bookingConfirmedClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Potvrzení sezení: ${formatDateTime(booking.startsAt)}`,
	text: lines(
		'Dobrý den,',
		'',
		'vaše sezení je potvrzeno.',
		'',
		sessionLines(booking),
		booking.videoUrl ? `Videohovor: ${booking.videoUrl}` : [],
		'',
		`Vaše rezervace: ${links.client}`
	)
});

export const bookingCreatedTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Nové sezení – ${booking.clientName}`,
	text: lines(
		`Rezervace vytvořená v administraci: ${booking.clientName} (${booking.clientEmail}).`,
		'',
		sessionLines(booking),
		booking.videoUrl ? `Videohovor: ${booking.videoUrl}` : [],
		'',
		`Rezervace: ${links.therapist}`
	)
});

export type PreviousTime = {
	startsAt: Date;
	endsAt: Date;
};

const previousTimeLine = (previous: PreviousTime) =>
	`Původní termín: ${formatDateTime(previous.startsAt)} – ${formatTime(previous.endsAt)}`;

export const bookingRescheduledClientEmail = (
	booking: BookingEmailData,
	links: Links,
	previous: PreviousTime
): Email => ({
	subject: `Vaše sezení bylo přesunuto na ${formatDateTime(booking.startsAt)}`,
	text: lines(
		'Dobrý den,',
		'',
		'vaše sezení bylo přesunuto na nový termín.',
		'',
		sessionLines(booking),
		previousTimeLine(previous),
		booking.videoUrl ? `Videohovor: ${booking.videoUrl}` : [],
		'',
		`Vaše rezervace: ${links.client}`
	)
});

export const bookingRescheduledTherapistEmail = (
	booking: BookingEmailData,
	links: Links,
	previous: PreviousTime
): Email => ({
	subject: `Přesunuté sezení – ${booking.clientName}, nově ${formatDateTime(booking.startsAt)}`,
	text: lines(
		`Sezení bylo přesunuto: ${booking.clientName} (${booking.clientEmail}).`,
		'',
		sessionLines(booking),
		previousTimeLine(previous),
		'',
		`Rezervace: ${links.therapist}`
	)
});

export const bookingCancelledClientEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Zrušení sezení: ${formatDateTime(booking.startsAt)}`,
	text: lines(
		'Dobrý den,',
		'',
		'terapeutka bohužel musela toto sezení zrušit.',
		'',
		sessionLines(booking),
		'',
		`Rezervovat jiný termín: ${links.client}`
	)
});

export const bookingCancelledTherapistEmail = (
	booking: BookingEmailData,
	links: Links
): Email => ({
	subject: `Zrušené sezení – ${booking.clientName}`,
	text: lines(
		`${booking.clientName} (${booking.clientEmail}) toto sezení zrušil(a).`,
		'',
		sessionLines(booking),
		'',
		`Rezervace: ${links.therapist}`
	)
});

export const contactMessageEmail = (message: {
	name: string;
	email: string;
	message: string;
}): Email => ({
	subject: `Nová zpráva z webu – ${message.name}`,
	text: lines(
		`Od: ${message.name} <${message.email}>`,
		'',
		message.message,
		'',
		'Odpovědět můžete přímo na tento e-mail.'
	)
});
