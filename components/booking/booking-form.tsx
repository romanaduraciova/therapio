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
				toast.error('Tento termín už není volný', {
					description: 'Někdo byl rychlejší. Vyberte si prosím jiný termín.'
				});
				form.resetField('startsAt');
				break;
			case 'SESSION_TYPE_NOT_FOUND':
				toast.error('Tento typ sezení už není dostupný', {
					description: 'Vyberte si prosím jiný typ sezení.'
				});
				form.resetField('typeId');
				form.resetField('startsAt');
				router.refresh();
				break;
			case 'TRY_AGAIN':
				toast.error('Rezervační systém je právě vytížený', {
					action: { label: 'Zkusit znovu', onClick: () => onSubmit(values) }
				});
				break;
			case 'UNAUTHORIZED':
				toast.error('Byli jste odhlášeni', {
					description: 'Pro rezervaci sezení se prosím znovu přihlaste.',
					action: {
						label: 'Přihlásit se',
						onClick: () => router.push('/prihlaseni?navrat=%2Frezervace')
					}
				});
				break;
			case 'FORBIDDEN':
				toast.error('Sezení si mohou rezervovat pouze klienti');
				break;
			default:
				toast.error('Rezervace se nezdařila', {
					description: 'Něco se pokazilo. Zkuste to prosím znovu.'
				});
		}
	};

	const onSubmit = (values: BookingFormValues) =>
		createBooking.mutate(values, {
			onSuccess: () => {
				toast.success('Rezervace odeslána, čeká na potvrzení', {
					description: 'Terapeutka vám rezervaci brzy potvrdí.'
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
						Rezervovat sezení
					</Button>
					<p className="text-muted-foreground text-sm">
						Rezervace čeká na potvrzení terapeutkou. Zrušit ji můžete nejpozději{' '}
						{CLIENT_CANCEL_DEADLINE_HOURS} hodin před začátkem sezení.
					</p>
				</div>
			</form>
		</FormProvider>
	);
};
