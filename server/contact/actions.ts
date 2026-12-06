'use server';

import {
	type ContactActionResult,
	type ContactMessageInput,
	contactMessageSchema
} from '@/modules/contact/schema';
import { takeContactAttempt } from '@/server/contact/rate-limit';
import { deliverContactMessage } from '@/server/email/notifications';

export const sendContactMessageAction = async (
	input: ContactMessageInput
): Promise<ContactActionResult> => {
	const parsed = contactMessageSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	if (!(await takeContactAttempt())) {
		return { ok: false, error: 'RATE_LIMITED' };
	}

	const sent = await deliverContactMessage(parsed.data);

	return sent ? { ok: true } : { ok: false, error: 'SEND_FAILED' };
};
