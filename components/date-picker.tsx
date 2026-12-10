'use client';

import { CalendarDropdown } from '@/components/calendar-dropdown';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/ui/popover';
import { formatDate, parseDateKey } from '@/lib/datetime';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';

type DatePickerProps = {
	'id'?: string;
	'value': string;
	'onChange': (value: string) => void;
	'aria-invalid'?: boolean;
};

const toLocalDate = (dateKey: string) => {
	const [year, month, day] = dateKey.split('-').map(Number);
	return new Date(year, month - 1, day);
};

export const DatePicker = ({
	id,
	value,
	onChange,
	'aria-invalid': ariaInvalid
}: DatePickerProps) => {
	const [open, setOpen] = useState(false);
	const date = value ? toLocalDate(value) : undefined;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger
				render={
					<Button
						id={id}
						variant="outline"
						aria-invalid={ariaInvalid}
						className="w-full justify-start pl-4 text-sm font-normal tracking-normal normal-case"
					>
						{value ? (
							formatDate(parseDateKey(value))
						) : (
							<span className="text-muted-foreground">Vyberte datum</span>
						)}
						<CalendarIcon data-icon="inline-end" className="ml-auto" />
					</Button>
				}
			/>
			<PopoverContent className="w-auto overflow-hidden p-0" align="start">
				<Calendar
					mode="single"
					selected={date}
					defaultMonth={date}
					captionLayout="dropdown"
					components={{ Dropdown: CalendarDropdown }}
					onSelect={selected => {
						if (selected) {
							onChange(format(selected, 'yyyy-MM-dd'));
						}
						setOpen(false);
					}}
				/>
			</PopoverContent>
		</Popover>
	);
};
