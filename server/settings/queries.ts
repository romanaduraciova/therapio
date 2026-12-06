import 'server-only';
import { db } from '@/db';
import { bookingTags } from '@/modules/booking/tags';
import { SETTINGS_ID } from '@/modules/settings/constants';
import { settingsTags } from '@/modules/settings/tags';
import { cacheLife, cacheTag } from 'next/cache';

export const getAllBookingTypes = async () => {
	'use cache';
	cacheTag(bookingTags.bookingTypes);
	cacheLife('max');

	return await db.query.bookingType.findMany({
		columns: {
			id: true,
			name: true,
			durationMin: true,
			priceCzk: true,
			active: true
		},
		orderBy: (type, { asc, desc }) => [
			desc(type.active),
			asc(type.priceCzk),
			asc(type.name)
		]
	});
};

export type AdminBookingTypes = Awaited<ReturnType<typeof getAllBookingTypes>>;

export const getPaymentSettings = async () => {
	'use cache';
	cacheTag(settingsTags.payment);
	cacheLife('max');

	return (
		(await db.query.settings.findFirst({
			where: (settings, { eq }) => eq(settings.id, SETTINGS_ID),
			columns: { accountHolder: true, bankName: true, iban: true }
		})) ?? null
	);
};

export type PaymentSettings = Awaited<ReturnType<typeof getPaymentSettings>>;

export const getCalendarFeedSettings = async () => {
	'use cache';
	cacheTag(settingsTags.payment, settingsTags.calendarFeed);
	cacheLife('max');

	const row = await db.query.settings.findFirst({
		where: (settings, { eq }) => eq(settings.id, SETTINGS_ID),
		columns: { calendarFeedToken: true }
	});

	return {
		hasPaymentSettings: row !== undefined,
		token: row?.calendarFeedToken ?? null
	};
};
