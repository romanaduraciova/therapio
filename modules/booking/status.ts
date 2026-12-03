import { type status } from '@/modules/booking/constants';

export type BookingStatus = (typeof status)[number];

export const effectiveStatus = (
	{ status: stored, endsAt }: { status: BookingStatus; endsAt: Date },
	now: Date = new Date()
): BookingStatus =>
	stored === 'confirmed' && endsAt <= now ? 'completed' : stored;

export const withEffectiveStatus = <
	T extends { status: BookingStatus; endsAt: Date }
>(
	booking: T,
	now: Date = new Date()
): T => ({ ...booking, status: effectiveStatus(booking, now) });
