import 'server-only';
import { type Email } from '@/modules/email/templates';
import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

type SendEmailInput = Email & {
	to: string;
	replyTo?: string;
};

export const sendEmail = async ({
	to,
	subject,
	text,
	replyTo
}: SendEmailInput) => {
	if (!resend) {
		console.warn(`RESEND_API_KEY is not set, skipping e-mail "${subject}"`);
		return false;
	}

	const { error } = await resend.emails
		.send({
			from: process.env.EMAIL_FROM ?? 'Therapio <onboarding@resend.dev>',
			to,
			subject,
			text,
			replyTo
		})
		.catch((error_: unknown) => ({ error: error_ }));

	if (error) {
		console.error(`Sending e-mail "${subject}" failed`, error);
		return false;
	}

	return true;
};
