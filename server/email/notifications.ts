import 'server-only';
import { db } from '@/db';
import { booking } from '@/db/schema/booking';
import { user } from '@/db/schema/user';
import { type ContactMessageInput } from '@/modules/contact/schema';
import {
	type BookingEmailData,
	type Email,
	type Links,
	type PreviousTime,
	bookingCancelledClientEmail,
	bookingCancelledTherapistEmail,
	bookingConfirmedClientEmail,
	bookingCreatedTherapistEmail,
	bookingRequestedClientEmail,
	bookingRequestedTherapistEmail,
	bookingRescheduledClientEmail,
	bookingRescheduledTherapistEmail,
	contactMessageEmail
} from '@/modules/email/templates';
import { sendEmail } from '@/server/email/send';
import { eq } from 'drizzle-orm';

const appUrl = (path: string) =>
	new URL(path, process.env.BETTER_AUTH_URL).toString();

const links: Links = {
	client: appUrl('/moje-rezervace'),
	therapist: appUrl('/admin/rezervace')
};

const getTherapistEmail = async () => {
	const therapist = await db.query.user.findFirst({
		where: eq(user.role, 'therapist'),
		columns: { email: true }
	});

	return therapist?.email ?? null;
};

const getBookingEmailData = async (
	bookingId: string
): Promise<BookingEmailData | null> => {
	const found = await db.query.booking.findFirst({
		where: eq(booking.id, bookingId),
		columns: { startsAt: true, endsAt: true, format: true, videoUrl: true },
		with: {
			client: { columns: { name: true, email: true } },
			bookingType: { columns: { name: true } }
		}
	});

	if (!found) {
		return null;
	}

	return {
		clientName: found.client.name,
		clientEmail: found.client.email,
		typeName: found.bookingType.name,
		startsAt: found.startsAt,
		endsAt: found.endsAt,
		format: found.format,
		videoUrl: found.videoUrl
	};
};

type Recipient = 'client' | 'therapist';
type Template = (booking: BookingEmailData, links: Links) => Email;

const notify = async (
	bookingId: string,
	templates: Partial<Record<Recipient, Template>>
) => {
	const [data, therapistEmail] = await Promise.all([
		getBookingEmailData(bookingId),
		getTherapistEmail()
	]);

	if (!data) {
		return;
	}

	const sends = [];

	if (templates.client) {
		sends.push(
			sendEmail({
				to: data.clientEmail,
				replyTo: therapistEmail ?? undefined,
				...templates.client(data, links)
			})
		);
	}

	if (templates.therapist && therapistEmail) {
		sends.push(
			sendEmail({
				to: therapistEmail,
				replyTo: data.clientEmail,
				...templates.therapist(data, links)
			})
		);
	}

	await Promise.all(sends);
};

export const notifyBookingRequested = (bookingId: string) =>
	notify(bookingId, {
		client: bookingRequestedClientEmail,
		therapist: bookingRequestedTherapistEmail
	});

export const notifyBookingCreatedByTherapist = (bookingId: string) =>
	notify(bookingId, {
		client: bookingConfirmedClientEmail,
		therapist: bookingCreatedTherapistEmail
	});

export const notifyBookingConfirmed = (bookingId: string) =>
	notify(bookingId, { client: bookingConfirmedClientEmail });

export const notifyBookingRescheduled = (
	bookingId: string,
	previous: PreviousTime
) =>
	notify(bookingId, {
		client: (booking, appLinks) =>
			bookingRescheduledClientEmail(booking, appLinks, previous),
		therapist: (booking, appLinks) =>
			bookingRescheduledTherapistEmail(booking, appLinks, previous)
	});

export const notifyBookingCancelled = (
	bookingId: string,
	cancelledBy: Recipient
) =>
	notify(
		bookingId,
		cancelledBy === 'therapist'
			? { client: bookingCancelledClientEmail }
			: { therapist: bookingCancelledTherapistEmail }
	);

export const deliverContactMessage = async (message: ContactMessageInput) => {
	const therapistEmail = await getTherapistEmail();

	if (!therapistEmail) {
		return false;
	}

	return await sendEmail({
		to: therapistEmail,
		replyTo: message.email,
		...contactMessageEmail(message)
	});
};
