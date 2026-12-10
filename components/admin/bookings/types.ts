import { bookingFormSchema } from '@/components/booking/types';
import type { BookingClientInput } from '@/modules/booking/schema';
import { z } from 'zod';

export const NEW_CLIENT = 'new';

export const newBookingFormSchema = bookingFormSchema
	.extend({
		clientId: z.string().min(1, 'Vyberte klienta'),
		name: z.string().trim().max(100),
		email: z.string().trim(),
		phone: z.string().trim().max(30)
	})
	.superRefine((values, ctx) => {
		if (values.clientId !== NEW_CLIENT) {
			return;
		}

		if (!values.name) {
			ctx.addIssue({
				code: 'custom',
				path: ['name'],
				message: 'Zadejte jméno klienta'
			});
		}

		if (!z.email().safeParse(values.email).success) {
			ctx.addIssue({
				code: 'custom',
				path: ['email'],
				message: 'Zadejte platný e-mail'
			});
		}
	});
export type NewBookingFormValues = z.infer<typeof newBookingFormSchema>;

export const toBookingClient = ({
	clientId,
	name,
	email,
	phone
}: NewBookingFormValues): BookingClientInput =>
	clientId === NEW_CLIENT
		? { kind: 'new', name, email, phone }
		: { kind: 'existing', clientId };

export type ClientOption = {
	id: string;
	name: string;
	email: string;
};
