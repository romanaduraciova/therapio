'use server';

import { randomBytes } from 'node:crypto';

import { db } from '@/db';
import { bookingType, settings } from '@/db/schema';
import { bookingTags } from '@/modules/booking/tags';
import { SETTINGS_ID } from '@/modules/settings/constants';
import {
	type CreateBookingTypeInput,
	type CreateBookingTypeResult,
	type PaymentSettingsFormInput,
	type SetBookingTypeActiveInput,
	type SettingsActionResult,
	type UpdateBookingTypeInput,
	createBookingTypeSchema,
	paymentSettingsSchema,
	setBookingTypeActiveSchema,
	updateBookingTypeSchema
} from '@/modules/settings/schema';
import { settingsTags } from '@/modules/settings/tags';
import { authorizeTherapist } from '@/server/session';
import { onUniqueViolation } from '@/server/unique-violation';
import { eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';

const bookingTypeConflicts = {
	'booking_type.name': { ok: false, error: 'NAME_TAKEN' }
} as const;

export const createBookingTypeAction = async (
	input: CreateBookingTypeInput
): Promise<CreateBookingTypeResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = createBookingTypeSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const result = await db
		.insert(bookingType)
		.values({ ...parsed.data, active: true })
		.returning({ id: bookingType.id })
		.then(([created]): CreateBookingTypeResult => ({
			ok: true,
			bookingTypeId: created.id
		}))
		.catch(onUniqueViolation<CreateBookingTypeResult>(bookingTypeConflicts));

	if (result.ok) {
		updateTag(bookingTags.bookingTypes);
	}

	return result;
};

export const updateBookingTypeAction = async (
	input: UpdateBookingTypeInput
): Promise<SettingsActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = updateBookingTypeSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { bookingTypeId, ...fields } = parsed.data;

	const result = await db
		.update(bookingType)
		.set(fields)
		.where(eq(bookingType.id, bookingTypeId))
		.returning({ id: bookingType.id })
		.then(([updated]): SettingsActionResult =>
			updated ? { ok: true } : { ok: false, error: 'BOOKING_TYPE_NOT_FOUND' }
		)
		.catch(onUniqueViolation<SettingsActionResult>(bookingTypeConflicts));

	if (result.ok) {
		updateTag(bookingTags.bookingTypes);
	}

	return result;
};

export const setBookingTypeActiveAction = async (
	input: SetBookingTypeActiveInput
): Promise<SettingsActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = setBookingTypeActiveSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { bookingTypeId, active } = parsed.data;

	const [updated] = await db
		.update(bookingType)
		.set({ active })
		.where(eq(bookingType.id, bookingTypeId))
		.returning({ id: bookingType.id });

	if (!updated) {
		return { ok: false, error: 'BOOKING_TYPE_NOT_FOUND' };
	}

	updateTag(bookingTags.bookingTypes);

	return { ok: true };
};

export const savePaymentSettingsAction = async (
	input: PaymentSettingsFormInput
): Promise<SettingsActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = paymentSettingsSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	await db
		.insert(settings)
		.values({ id: SETTINGS_ID, ...parsed.data })
		.onConflictDoUpdate({ target: settings.id, set: parsed.data });

	updateTag(settingsTags.payment);

	return { ok: true };
};

export const regenerateCalendarFeedTokenAction =
	async (): Promise<SettingsActionResult> => {
		const denied = await authorizeTherapist();

		if (denied) {
			return { ok: false, error: denied };
		}

		const [updated] = await db
			.update(settings)
			.set({ calendarFeedToken: randomBytes(32).toString('base64url') })
			.where(eq(settings.id, SETTINGS_ID))
			.returning({ id: settings.id });

		if (!updated) {
			return { ok: false, error: 'PAYMENT_SETTINGS_MISSING' };
		}

		updateTag(settingsTags.calendarFeed);

		return { ok: true };
	};
