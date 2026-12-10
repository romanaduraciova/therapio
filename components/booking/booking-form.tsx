'use client';

import { BookingSummary } from '@/components/booking/booking-summary';
import { SessionTypeFields } from '@/components/booking/session-type-fields';
import { SlotPicker } from '@/components/booking/slot-picker';
import {
	type BookingFormValues,
	type BookingTypeOption,
	bookingFormSchema
} from '@/components/booking/types';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { BookingActionError, useCreateBooking } from '@/modules/booking/api';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type BookingFormProps = {
	bookingTypes: readonly BookingTypeOption[];
};

export const BookingForm = ({ bookingTypes }: BookingFormProps) => {
	const router = useRouter();
	const createBooking = useCreateBooking();
	const form = useForm<BookingFormValues>({
		resolver: zodResolver(bookingFormSchema),
		defaultValues: { format: 'in_person' }
	});

	const onError = (error: Error, values: BookingFormValues) => {
		const code = error instanceof BookingActionError ? error.code : undefined;

		switch (code) {
			case 'SLOT_UNAVAILABLE':
				toast.error('This time is no longer available', {
					description: 'Someone was faster. Please choose another time.'
				});
				form.resetField('startsAt');
				break;
			case 'SESSION_TYPE_NOT_FOUND':
				toast.error('This session type is no longer available', {
					description: 'Please choose another session type.'
				});
				form.resetField('typeId');
				form.resetField('startsAt');
				router.refresh();
				break;
			case 'TRY_AGAIN':
				toast.error('The booking system is busy right now', {
					action: { label: 'Try again', onClick: () => onSubmit(values) }
				});
				break;
			case 'UNAUTHORIZED':
				toast.error('You are signed out', {
					description: 'Please sign in again to book a session.',
					action: {
						label: 'Sign in',
						onClick: () => router.push('/prihlaseni?navrat=%2Frezervace')
					}
				});
				break;
			case 'FORBIDDEN':
				toast.error('Only clients can book sessions');
				break;
			default:
				toast.error('Booking failed', {
					description: 'Something went wrong. Please try again.'
				});
		}
	};

	const onSubmit = (values: BookingFormValues) =>
		createBooking.mutate(values, {
			onSuccess: () => {
				toast.success('Booking requested, awaiting confirmation', {
					description: 'Your therapist will confirm the booking soon.'
				});
				router.push('/moje-rezervace');
			},
			onError: error => onError(error, values)
		});

	return (
		<FormProvider {...form}>
			<form
				noValidate
				onSubmit={form.handleSubmit(onSubmit)}
				className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]"
			>
				<div className="flex flex-col gap-10">
					<SessionTypeFields bookingTypes={bookingTypes} />
					<SlotPicker />
				</div>

				<div className="flex flex-col gap-4 lg:sticky lg:top-24">
					<BookingSummary bookingTypes={bookingTypes} />
					<Button
						type="submit"
						size="lg"
						disabled={createBooking.isPending || createBooking.isSuccess}
					>
						{createBooking.isPending && <Spinner />}
						Book session
					</Button>
					<p className="text-muted-foreground text-sm">
						Your booking stays pending until the therapist confirms it. You can
						cancel it up to {CLIENT_CANCEL_DEADLINE_HOURS} hours before the
						session.
					</p>
				</div>
			</form>
		</FormProvider>
	);
};
