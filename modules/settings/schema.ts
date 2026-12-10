import { isValidIban, normalizeIban } from '@/modules/settings/iban';
import { z } from 'zod';

const requiredText = (max: number) =>
	z
		.string()
		.trim()
		.min(1, 'Pole nesmí být prázdné')
		.max(max, `Může mít nejvýše ${max} znaků`);

const wholeNumber = (min: number, max: number) =>
	z
		.number({ error: 'Zadejte celé číslo' })
		.int('Zadejte celé číslo')
		.min(min, `Musí být alespoň ${min}`)
		.max(max, `Může být nejvýše ${max}`);

export const bookingTypeIdSchema = z.object({ bookingTypeId: z.uuid() });

export const bookingTypeFieldsSchema = z.object({
	name: requiredText(100),
	durationMin: wholeNumber(5, 480),
	priceCzk: wholeNumber(0, 100_000)
});
export type BookingTypeFieldsInput = z.infer<typeof bookingTypeFieldsSchema>;

export const createBookingTypeSchema = bookingTypeFieldsSchema;
export type CreateBookingTypeInput = z.infer<typeof createBookingTypeSchema>;

export const updateBookingTypeSchema = bookingTypeIdSchema.extend(
	bookingTypeFieldsSchema.shape
);
export type UpdateBookingTypeInput = z.infer<typeof updateBookingTypeSchema>;

export const setBookingTypeActiveSchema = bookingTypeIdSchema.extend({
	active: z.boolean()
});
export type SetBookingTypeActiveInput = z.infer<
	typeof setBookingTypeActiveSchema
>;

export const paymentSettingsSchema = z.object({
	accountHolder: requiredText(200),
	bankName: requiredText(200),
	iban: z
		.string()
		.trim()
		.min(1, 'Pole nesmí být prázdné')
		.refine(isValidIban, 'Zadejte platný IBAN')
		.transform(normalizeIban)
});
export type PaymentSettingsFormInput = z.input<typeof paymentSettingsSchema>;
export type PaymentSettingsInput = z.output<typeof paymentSettingsSchema>;

export const settingsActionErrors = [
	'UNAUTHORIZED',
	'FORBIDDEN',
	'INVALID_INPUT',
	'BOOKING_TYPE_NOT_FOUND',
	'NAME_TAKEN',
	'PAYMENT_SETTINGS_MISSING'
] as const;
export type SettingsActionErrorCode = (typeof settingsActionErrors)[number];

export type SettingsActionResult<T = Record<never, never>> =
	| ({ ok: true } & T)
	| { ok: false; error: SettingsActionErrorCode };

export type CreateBookingTypeResult = SettingsActionResult<{
	bookingTypeId: string;
}>;
