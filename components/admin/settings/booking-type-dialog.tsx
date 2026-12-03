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
			toast.success(isEdit ? 'Session type saved' : 'Session type added');
			setOpen(false);
			return;
		}

		switch (result.error) {
			case 'NAME_TAKEN':
				form.setError('name', {
					message: 'A session type with this name already exists'
				});
				return;
			case 'BOOKING_TYPE_NOT_FOUND':
				toast.error('This session type no longer exists.');
				setOpen(false);
				return;
			default:
				toast.error('Could not save the session type. Please try again.');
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
							Edit
						</Button>
					) : (
						<Button size="sm">
							<Plus data-icon="inline-start" />
							Add session type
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
								{isEdit ? 'Edit session type' : 'Add session type'}
							</AlertDialogTitle>
							{isEdit && (
								<AlertDialogDescription className="flex items-center gap-2">
									<Info className="size-4 shrink-0" />
									A price change does not affect existing bookings.
								</AlertDialogDescription>
							)}
						</AlertDialogHeader>
						<FormField name="name" id={nameId} label="Name">
							<Input
								id={nameId}
								autoComplete="off"
								aria-invalid={!!errors.name}
								{...form.register('name')}
							/>
						</FormField>
						<div className="grid gap-6 sm:grid-cols-2">
							<FormField
								name="durationMin"
								id={durationId}
								label="Duration (min)"
							>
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
							<FormField name="priceCzk" id={priceId} label="Price (CZK)">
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
								Cancel
							</AlertDialogCancel>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Save
							</Button>
						</AlertDialogFooter>
					</form>
				</FormProvider>
			</AlertDialogContent>
		</AlertDialog>
	);
};
