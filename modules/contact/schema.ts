import { z } from 'zod';

export const contactMessageSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Enter your name')
		.max(100, 'Name is too long'),
	email: z.email('Enter a valid e-mail'),
	message: z
		.string()
		.trim()
		.min(1, 'Enter a message')
		.max(5000, 'Message must be at most 5,000 characters')
});
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
