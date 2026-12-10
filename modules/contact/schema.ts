import { z } from 'zod';

export const contactMessageSchema = z.object({
	name: z
		.string()
		.trim()
		.min(1, 'Zadejte své jméno')
		.max(100, 'Jméno je příliš dlouhé'),
	email: z.email('Zadejte platný e-mail'),
	message: z
		.string()
		.trim()
		.min(1, 'Napište zprávu')
		.max(5000, 'Zpráva může mít nejvýše 5000 znaků')
});
export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
