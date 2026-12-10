'use client';

import {
	type BookingFormValues,
	type BookingTypeOption,
	formatLabels
} from '@/components/booking/types';
import { formatDateTime } from '@/lib/datetime';
import { formatCzk } from '@/lib/format';
import { useFormContext, useWatch } from 'react-hook-form';

type BookingSummaryProps = {
	bookingTypes: readonly BookingTypeOption[];
};

export const BookingSummary = ({ bookingTypes }: BookingSummaryProps) => {
	const { control } = useFormContext<BookingFormValues>();
	const [typeId, format, startsAt] = useWatch({
		control,
		name: ['typeId', 'format', 'startsAt']
	});

	const bookingType = bookingTypes.find(type => type.id === typeId);
	const rows = [
		['Session type', bookingType?.name ?? '—'],
		['Format', formatLabels[format]],
		['Date and time', startsAt ? formatDateTime(startsAt) : '—'],
		['Duration', bookingType ? `${bookingType.durationMin} min` : '—']
	] as const;

	return (
		<section
			aria-labelledby="booking-summary-title"
			className="bg-card flex flex-col gap-4 border p-6"
		>
			<h2 id="booking-summary-title" className="font-heading text-xl font-bold">
				Your booking
			</h2>
			<dl className="flex flex-col text-sm">
				{rows.map(([label, value]) => (
					<div
						key={label}
						className="flex items-baseline justify-between gap-4 border-b py-2.5"
					>
						<dt className="text-muted-foreground">{label}</dt>
						<dd className="text-right font-medium">{value}</dd>
					</div>
				))}
				<div className="flex items-baseline justify-between gap-4 pt-3">
					<dt className="font-semibold">Price</dt>
					<dd className="text-lg font-bold">
						{bookingType ? formatCzk(bookingType.priceCzk) : '—'}
					</dd>
				</div>
			</dl>
		</section>
	);
};
