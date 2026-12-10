'use client';

import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { DialogClose, DialogFooter } from '@/components/ui/dialog';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { timeOptions } from '@/modules/booking/availability';
import {
	type BlockFormInput,
	type BookingActionErrorCode,
	blockFormSchema
} from '@/modules/booking/schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { type ReactNode } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';

export const blockErrorMessage = (error: BookingActionErrorCode) => {
	switch (error) {
		case 'BLOCK_OVERLAP':
			return 'Tento blok se překrývá s jiným blokem';
		case 'BOOKINGS_OUTSIDE_BLOCK':
			return 'Některé rezervace by byly mimo blok';
		case 'BLOCK_HAS_BOOKINGS':
			return 'Blok s rezervacemi nelze smazat';
		case 'BLOCK_NOT_FOUND':
			return 'Tento blok už neexistuje';
		case 'INVALID_INPUT':
			return 'Blok musí být v budoucnosti, mezi 7:00 a 20:00';
		default:
			return 'Něco se pokazilo, zkuste to prosím znovu';
	}
};

const TimeSelect = ({ name }: { name: 'startTime' | 'endTime' }) => (
	<Controller
		name={name}
		render={({ field, fieldState }) => (
			<Select
				items={timeOptions.map(time => ({ value: time, label: time }))}
				value={field.value}
				onValueChange={field.onChange}
			>
				<SelectTrigger
					id={name}
					className="w-full"
					aria-invalid={fieldState.invalid}
					onBlur={field.onBlur}
				>
					<SelectValue />
				</SelectTrigger>
				<SelectContent>
					{timeOptions.map(time => (
						<SelectItem key={time} value={time}>
							{time}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		)}
	/>
);

type BlockFormProps = {
	defaultValues: BlockFormInput;
	submitLabel: string;
	onSubmit: (values: BlockFormInput) => Promise<void>;
	children?: ReactNode;
};

export const BlockForm = ({
	defaultValues,
	submitLabel,
	onSubmit,
	children
}: BlockFormProps) => {
	const form = useForm<BlockFormInput>({
		resolver: zodResolver(blockFormSchema),
		mode: 'onTouched',
		defaultValues
	});
	const { errors, isSubmitting } = form.formState;

	return (
		<FormProvider {...form}>
			<form
				noValidate
				onSubmit={form.handleSubmit(onSubmit)}
				className="contents"
			>
				<FormField name="date" label="Datum">
					<Controller
						control={form.control}
						name="date"
						render={({ field }) => (
							<DatePicker
								id="date"
								value={field.value}
								onChange={field.onChange}
								aria-invalid={!!errors.date}
							/>
						)}
					/>
				</FormField>

				<div className="grid grid-cols-2 gap-4">
					<FormField name="startTime" label="Od">
						<TimeSelect name="startTime" />
					</FormField>
					<FormField name="endTime" label="Do">
						<TimeSelect name="endTime" />
					</FormField>
				</div>

				<DialogFooter className="sm:justify-between">
					{children ?? <span />}
					<div className="flex flex-col-reverse gap-2 sm:flex-row">
						<DialogClose
							render={<Button type="button" variant="outline" size="sm" />}
						>
							Zrušit
						</DialogClose>
						<Button type="submit" size="sm" disabled={isSubmitting}>
							{isSubmitting && <Spinner />}
							{submitLabel}
						</Button>
					</div>
				</DialogFooter>
			</form>
		</FormProvider>
	);
};
