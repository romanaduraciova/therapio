'use client';

import { bookingErrorMessage } from '@/components/admin/bookings/booking-error-message';
import {
	type ClientOption,
	NEW_CLIENT,
	type NewBookingFormValues,
	newBookingFormSchema,
	toBookingClient
} from '@/components/admin/bookings/types';
import { SessionTypeFields } from '@/components/booking/session-type-fields';
import { SlotPicker } from '@/components/booking/slot-picker';
import type { BookingTypeOption } from '@/components/booking/types';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { bookingKeys } from '@/modules/booking/api';
import { createBookingForClientAction } from '@/server/bookings/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

const defaultValues = {
	clientId: '',
	name: '',
	email: '',
	phone: '',
	format: 'in_person'
} as const;

type NewBookingDialogProps = {
	clients: ClientOption[];
	bookingTypes: readonly BookingTypeOption[];
};

export const NewBookingDialog = ({
	clients,
	bookingTypes
}: NewBookingDialogProps) => {
	const queryClient = useQueryClient();
	const [open, setOpen] = useState(false);
	const form = useForm<NewBookingFormValues>({
		resolver: zodResolver(newBookingFormSchema),
		defaultValues
	});
	const { errors, isSubmitting } = form.formState;
	const clientId = useWatch({ control: form.control, name: 'clientId' });

	const clientItems = [
		...clients.map(client => ({
			value: client.id,
			label: `${client.name} (${client.email})`
		})),
		{ value: NEW_CLIENT, label: 'Nový klient' }
	];

	const onSubmit = async (values: NewBookingFormValues) => {
		const result = await createBookingForClientAction({
			typeId: values.typeId,
			startsAt: values.startsAt,
			format: values.format,
			client: toBookingClient(values)
		});

		await queryClient.invalidateQueries({ queryKey: bookingKeys.freeSlotsAll });

		if (!result.ok) {
			toast.error(bookingErrorMessage(result.error));

			if (result.error === 'SLOT_UNAVAILABLE') {
				form.resetField('startsAt');
			}
			return;
		}

		toast.success('Rezervace vytvořena');
		setOpen(false);
		form.reset(defaultValues);
	};

	return (
		<Dialog
			open={open}
			onOpenChange={nextOpen => {
				if (isSubmitting) {
					return;
				}

				if (nextOpen) {
					form.reset(defaultValues);
				}

				setOpen(nextOpen);
			}}
		>
			<DialogTrigger
				render={
					<Button>
						<Plus />
						Nová rezervace
					</Button>
				}
			/>
			<DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>Nová rezervace</DialogTitle>
				</DialogHeader>
				<FormProvider {...form}>
					<form
						noValidate
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex flex-col gap-8"
					>
						<div className="flex flex-col gap-4">
							<FormField name="clientId" label="Klient">
								<Controller
									control={form.control}
									name="clientId"
									render={({ field, fieldState }) => (
										<Select
											items={clientItems}
											value={field.value || null}
											onValueChange={value => field.onChange(value ?? '')}
										>
											<SelectTrigger
												id="clientId"
												className="w-full"
												aria-invalid={fieldState.invalid}
												onBlur={field.onBlur}
											>
												<SelectValue placeholder="Vyberte klienta" />
											</SelectTrigger>
											<SelectContent>
												{clientItems.map(item => (
													<SelectItem key={item.value} value={item.value}>
														{item.label}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									)}
								/>
							</FormField>

							{clientId === NEW_CLIENT && (
								<div className="grid gap-4 sm:grid-cols-3">
									<FormField name="name" label="Jméno">
										<Input
											id="name"
											aria-invalid={!!errors.name}
											{...form.register('name')}
										/>
									</FormField>
									<FormField name="email" label="E-mail">
										<Input
											id="email"
											type="email"
											aria-invalid={!!errors.email}
											{...form.register('email')}
										/>
									</FormField>
									<FormField name="phone" label="Telefon (nepovinné)">
										<Input
											id="phone"
											type="tel"
											aria-invalid={!!errors.phone}
											{...form.register('phone')}
										/>
									</FormField>
								</div>
							)}
						</div>

						<SessionTypeFields bookingTypes={bookingTypes} />
						<SlotPicker showLeadTime={false} />

						<DialogFooter>
							<DialogClose
								render={<Button type="button" variant="outline" size="sm" />}
								disabled={isSubmitting}
							>
								Zrušit
							</DialogClose>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Vytvořit rezervaci
							</Button>
						</DialogFooter>
					</form>
				</FormProvider>
			</DialogContent>
		</Dialog>
	);
};
