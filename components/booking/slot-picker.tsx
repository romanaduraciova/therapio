'use client';

import type { BookingFormValues } from '@/components/booking/types';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
	FieldDescription,
	FieldError,
	FieldLegend,
	FieldSet
} from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Skeleton } from '@/components/ui/skeleton';
import {
	APP_TIME_ZONE,
	formatDayLong,
	formatTime,
	monthRange,
	parseDateKey,
	toDateKey,
	toMonthKey
} from '@/lib/datetime';
import { useFreeSlots } from '@/modules/booking/api';
import { BOOKING_LEAD_TIME_HOURS } from '@/modules/booking/constants';
import { useState } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';

type SlotPickerProps = {
	excludeBookingId?: string;
	showLeadTime?: boolean;
};

export const SlotPicker = ({
	excludeBookingId,
	showLeadTime = true
}: SlotPickerProps) => {
	const { control, resetField } = useFormContext<BookingFormValues>();
	const typeId = useWatch({ control, name: 'typeId' });

	const [firstMonth] = useState(() =>
		parseDateKey(`${toMonthKey(new Date())}-01`)
	);
	const [month, setMonth] = useState(firstMonth);
	const [selectedDay, setSelectedDay] = useState<{
		typeId: string;
		date: string;
	}>();
	const day =
		typeId && selectedDay?.typeId === typeId ? selectedDay.date : undefined;

	const slots = useFreeSlots(typeId, toMonthKey(month), excludeBookingId);
	const days = slots.data?.days ?? [];
	const freeDays = new Set(
		days
			.filter(({ slots: daySlots }) => daySlots.some(slot => slot.available))
			.map(({ date }) => date)
	);
	const daySlots = days.find(({ date }) => date === day)?.slots;

	return (
		<Controller
			control={control}
			name="startsAt"
			render={({ field, fieldState }) => (
				<FieldSet data-invalid={fieldState.invalid}>
					<FieldLegend>
						<h2 className="font-heading text-xl font-bold normal-case">
							Date and time
						</h2>
					</FieldLegend>
					{showLeadTime && (
						<FieldDescription>
							Sessions can be booked at least {BOOKING_LEAD_TIME_HOURS} hours in
							advance.
						</FieldDescription>
					)}

					{typeId ? (
						<div className="bg-card flex flex-col gap-6 border p-6 md:flex-row md:items-stretch">
							<Calendar
								mode="single"
								required
								timeZone={APP_TIME_ZONE}
								weekStartsOn={1}
								showOutsideDays={false}
								month={month}
								onMonthChange={setMonth}
								startMonth={firstMonth}
								selected={day ? parseDateKey(day) : undefined}
								onSelect={date => {
									setSelectedDay({ typeId, date: toDateKey(date) });
									resetField('startsAt');
								}}
								disabled={date => !freeDays.has(toDateKey(date))}
								modifiers={{ free: date => freeDays.has(toDateKey(date)) }}
								modifiersClassNames={{ free: 'bg-primary/10 font-semibold' }}
								className="bg-transparent p-0 [--cell-size:--spacing(10)]"
							/>

							<div className="flex flex-1 flex-col gap-4 border-t pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-6">
								{slots.isPending && (
									<div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
										{Array.from({ length: 8 }, (_, index) => (
											<Skeleton key={index} className="h-6" />
										))}
									</div>
								)}

								{slots.isError && (
									<div className="flex flex-col items-start gap-3 border border-dashed p-4 text-sm">
										<p>Free times could not be loaded.</p>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => void slots.refetch()}
										>
											Try again
										</Button>
									</div>
								)}

								{slots.isSuccess && freeDays.size === 0 && (
									<div className="flex flex-col items-start gap-3 border border-dashed p-4 text-sm">
										<p>No free times this month.</p>
										<Button
											type="button"
											variant="outline"
											size="sm"
											onClick={() => setMonth(monthRange(toMonthKey(month)).to)}
										>
											Next month
										</Button>
									</div>
								)}

								{slots.isSuccess && freeDays.size > 0 && !daySlots && (
									<p className="text-muted-foreground text-sm">
										Choose a highlighted day to see free times.
									</p>
								)}

								{day && daySlots && (
									<>
										<div className="flex flex-col gap-1">
											<p className="font-semibold">
												{formatDayLong(parseDateKey(day))}
											</p>
										</div>
										<RadioGroup
											aria-label={`Free times on ${formatDayLong(parseDateKey(day))}`}
											name={field.name}
											value={field.value?.toISOString() ?? null}
											inputRef={field.ref}
											onValueChange={value => field.onChange(new Date(value))}
											className="grid-cols-3"
										>
											{daySlots.map(slot => (
												<RadioGroupItem
													key={slot.startsAt.getTime()}
													variant="tile"
													value={slot.startsAt.toISOString()}
													disabled={!slot.available}
												>
													{formatTime(slot.startsAt)}
													{!slot.available && (
														<span className="sr-only"> (taken)</span>
													)}
												</RadioGroupItem>
											))}
										</RadioGroup>
									</>
								)}

								<ul className="text-muted-foreground flex flex-wrap gap-4 text-sm">
									<li className="flex items-center gap-2">
										<span className="bg-primary/10 size-4" />
										Free
									</li>
									<li className="flex items-center gap-2">
										<span className="bg-primary size-4" />
										Selected
									</li>
									<li className="flex items-center gap-2">
										<span className="bg-muted size-4 border" />
										Taken
									</li>
								</ul>
							</div>
						</div>
					) : (
						<p className="text-muted-foreground border border-dashed p-4 text-sm">
							Choose a session type to see free times.
						</p>
					)}

					<FieldError errors={[fieldState.error]} />
				</FieldSet>
			)}
		/>
	);
};
