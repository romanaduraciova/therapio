import { type status } from '@/modules/booking/constants';

export type BookingStatus = (typeof status)[number];

type StatusFields = { status: BookingStatus; startsAt: Date; endsAt: Date };

export const effectiveStatus = (
	{ status: stored, startsAt, endsAt }: StatusFields,
	now: Date = new Date()
): BookingStatus => {
	if (stored === 'confirmed' && endsAt <= now) {
		return 'completed';
	}

	if (stored === 'pending' && startsAt <= now) {
		return 'cancelled';
	}

	return stored;
};

export const withEffectiveStatus = <T extends StatusFields>(
	booking: T,
	now: Date = new Date()
): T => ({ ...booking, status: effectiveStatus(booking, now) });
