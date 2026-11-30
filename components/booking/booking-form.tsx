'use client';

import { BookingSummary } from '@/components/booking/booking-summary';
import { SessionTypeFields } from '@/components/booking/session-type-fields';
import { SlotPicker } from '@/components/booking/slot-picker';
import {
	type BookingFormValues,
	type BookingTypeOption,
	bookingFormSchema
} from '@/components/booking/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm } from 'react-hook-form';

type BookingFormProps = {
	bookingTypes: readonly BookingTypeOption[];
};

export const BookingForm = ({ bookingTypes }: BookingFormProps) => {
	const form = useForm<BookingFormValues>({
		resolver: zodResolver(bookingFormSchema),
		defaultValues: { format: 'in_person' }
	});

	return (
		<FormProvider {...form}>
			<form
				noValidate
				className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]"
			>
				<div className="flex flex-col gap-10">
					<SessionTypeFields bookingTypes={bookingTypes} />
					<SlotPicker />
				</div>

				<div className="flex flex-col gap-4 lg:sticky lg:top-24">
					<BookingSummary bookingTypes={bookingTypes} />
				</div>
			</form>
		</FormProvider>
	);
};
