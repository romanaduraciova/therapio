'use server';

import {
	type ContactMessageInput,
	contactMessageSchema
} from '@/modules/contact/schema';
import { deliverContactMessage } from '@/server/email/notifications';

export const sendContactMessageAction = async (
	input: ContactMessageInput
): Promise<{ ok: boolean }> => {
	const parsed = contactMessageSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false };
	}

	return { ok: await deliverContactMessage(parsed.data) };
};
