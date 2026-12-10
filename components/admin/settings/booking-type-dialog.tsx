'use client';

import { FormField } from '@/components/form-field';
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
	type BookingTypeFieldsInput,
	bookingTypeFieldsSchema
} from '@/modules/settings/schema';
import {
	createBookingTypeAction,
	updateBookingTypeAction
} from '@/server/settings/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info, Pencil, Plus } from 'lucide-react';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type BookingTypeDialogProps = {
	bookingType?: BookingTypeFieldsInput & { id: string };
};

export const BookingTypeDialog = ({ bookingType }: BookingTypeDialogProps) => {
	const isEdit = Boolean(bookingType);
	const [open, setOpen] = useState(false);
	const defaultValues: Partial<BookingTypeFieldsInput> = bookingType
		? {
				name: bookingType.name,
				durationMin: bookingType.durationMin,
				priceCzk: bookingType.priceCzk
			}
		: { name: '' };
	const form = useForm<BookingTypeFieldsInput>({
		resolver: zodResolver(bookingTypeFieldsSchema),
		mode: 'onTouched',
		defaultValues
	});
	const { errors, isSubmitting } = form.formState;

	const onOpenChange = (nextOpen: boolean) => {
		if (isSubmitting) {
			return;
		}

		if (nextOpen) {
			form.reset(defaultValues);
		}

		setOpen(nextOpen);
	};

	const onSubmit = async (values: BookingTypeFieldsInput) => {
		const result = bookingType
			? await updateBookingTypeAction({
					bookingTypeId: bookingType.id,
					...values
				})
			: await createBookingTypeAction(values);

		if (result.ok) {
			toast.success(isEdit ? 'Typ sezení byl uložen' : 'Typ sezení byl přidán');
			setOpen(false);
			return;
		}

		switch (result.error) {
			case 'NAME_TAKEN':
				form.setError('name', {
					message: 'Typ sezení s tímto názvem už existuje'
				});
				return;
			case 'BOOKING_TYPE_NOT_FOUND':
				toast.error('Tento typ sezení už neexistuje.');
				setOpen(false);
				return;
			default:
				toast.error('Typ sezení se nepodařilo uložit. Zkuste to prosím znovu.');
		}
	};

	const idPrefix = `booking-type-${bookingType?.id ?? 'new'}`;
	const nameId = `${idPrefix}-name`;
	const durationId = `${idPrefix}-duration`;
	const priceId = `${idPrefix}-price`;

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogTrigger
				render={
					isEdit ? (
						<Button variant="outline" size="sm">
							<Pencil data-icon="inline-start" />
							Upravit
						</Button>
					) : (
						<Button size="sm">
							<Plus data-icon="inline-start" />
							Přidat typ sezení
						</Button>
					)
				}
			/>
			<AlertDialogContent>
				<FormProvider {...form}>
					<form
						noValidate
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex min-w-0 flex-col gap-6"
					>
						<AlertDialogHeader>
							<AlertDialogTitle>
								{isEdit ? 'Upravit typ sezení' : 'Přidat typ sezení'}
							</AlertDialogTitle>
							{isEdit && (
								<AlertDialogDescription className="flex items-center gap-2">
									<Info className="size-4 shrink-0" />
									Změna ceny neovlivní existující rezervace.
								</AlertDialogDescription>
							)}
						</AlertDialogHeader>
						<FormField name="name" id={nameId} label="Název">
							<Input
								id={nameId}
								autoComplete="off"
								aria-invalid={!!errors.name}
								{...form.register('name')}
							/>
						</FormField>
						<div className="grid gap-6 sm:grid-cols-2">
							<FormField name="durationMin" id={durationId} label="Délka (min)">
								<Input
									id={durationId}
									type="number"
									inputMode="numeric"
									min={5}
									step={5}
									aria-invalid={!!errors.durationMin}
									{...form.register('durationMin', { valueAsNumber: true })}
								/>
							</FormField>
							<FormField name="priceCzk" id={priceId} label="Cena (Kč)">
								<Input
									id={priceId}
									type="number"
									inputMode="numeric"
									min={0}
									step={50}
									aria-invalid={!!errors.priceCzk}
									{...form.register('priceCzk', { valueAsNumber: true })}
								/>
							</FormField>
						</div>
						<AlertDialogFooter>
							<AlertDialogCancel size="sm" disabled={isSubmitting}>
								Zrušit
							</AlertDialogCancel>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Uložit
							</Button>
						</AlertDialogFooter>
					</form>
				</FormProvider>
			</AlertDialogContent>
		</AlertDialog>
	);
};
