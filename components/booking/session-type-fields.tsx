'use client';

import {
	type BookingFormValues,
	type BookingTypeOption,
	formatLabels
} from '@/components/booking/types';
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
	FieldLegend,
	FieldSet,
	FieldTitle
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { formatCzk } from '@/lib/format';
import { format as formats } from '@/modules/booking/constants';
import { Controller, useFormContext } from 'react-hook-form';

type SessionTypeFieldsProps = {
	bookingTypes: readonly BookingTypeOption[];
};

export const SessionTypeFields = ({ bookingTypes }: SessionTypeFieldsProps) => {
	const { control, resetField } = useFormContext<BookingFormValues>();

	return (
		<>
			<Controller
				control={control}
				name="typeId"
				render={({ field, fieldState }) => (
					<FieldSet data-invalid={fieldState.invalid}>
						<FieldLegend>
							<h2 className="font-heading text-xl font-bold normal-case">
								Session type
							</h2>
						</FieldLegend>
						<RadioGroup
							name={field.name}
							value={field.value ?? null}
							inputRef={field.ref}
							onValueChange={value => {
								field.onChange(value);
								resetField('startsAt');
							}}
						>
							{bookingTypes.map(type => (
								<FieldLabel key={type.id} htmlFor={`type-${type.id}`}>
									<Field orientation="horizontal">
										<RadioGroupItem
											id={`type-${type.id}`}
											value={type.id}
											aria-invalid={fieldState.invalid}
										/>
										<FieldContent>
											<FieldTitle>{type.name}</FieldTitle>
											<FieldDescription>
												{type.durationMin} min
											</FieldDescription>
										</FieldContent>
										<span className="font-bold">
											{formatCzk(type.priceCzk)}
										</span>
									</Field>
								</FieldLabel>
							))}
						</RadioGroup>
						<FieldError errors={[fieldState.error]} />
					</FieldSet>
				)}
			/>

			<Controller
				control={control}
				name="format"
				render={({ field }) => (
					<FieldSet>
						<FieldLegend>
							<h2 className="font-heading text-xl font-bold normal-case">
								Format
							</h2>
						</FieldLegend>
						<RadioGroup
							name={field.name}
							value={field.value}
							inputRef={field.ref}
							onValueChange={field.onChange}
							className="grid-cols-2"
						>
							{formats.map(option => (
								<RadioGroupItem key={option} variant="tile" value={option}>
									{formatLabels[option]}
								</RadioGroupItem>
							))}
						</RadioGroup>
						{field.value === 'online' && (
							<FieldDescription>
								You will get the video call link after confirmation.
							</FieldDescription>
						)}
					</FieldSet>
				)}
			/>
		</>
	);
};
