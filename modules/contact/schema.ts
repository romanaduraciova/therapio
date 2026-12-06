import { z } from 'zod';

import { CONTACT_MESSAGE_MAX, CONTACT_NAME_MAX } from './constants';

export const contactMessageSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Enter your name')
		.max(CONTACT_NAME_MAX, `Use at most ${CONTACT_NAME_MAX} characters`),
	email: z.email('Enter a valid e-mail'),
	message: z
		.string()
		.trim()
		.min(1, 'Enter a message')
		.max(CONTACT_MESSAGE_MAX, `Use at most ${CONTACT_MESSAGE_MAX} characters`)
});
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;

export const contactActionErrors = [
	'INVALID_INPUT',
	'RATE_LIMITED',
	'SEND_FAILED'
] as const;
export type ContactActionError = (typeof contactActionErrors)[number];

export type ContactActionResult =
	| { ok: true }
	| { ok: false; error: ContactActionError };
