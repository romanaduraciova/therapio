'use client';

import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import type { ChangeEvent } from 'react';
import type { DropdownProps } from 'react-day-picker';

export const CalendarDropdown = ({
	options = [],
	value,
	onChange,
	disabled,
	'aria-label': ariaLabel
}: DropdownProps) => {
	const items = options.map(option => ({
		value: option.value,
		label: option.label
	}));

	return (
		<Select
			items={items}
			value={Number(value)}
			disabled={disabled}
			onValueChange={nextValue =>
				onChange?.({
					target: { value: String(nextValue) }
				} as ChangeEvent<HTMLSelectElement>)
			}
		>
			<SelectTrigger
				size="sm"
				aria-label={ariaLabel}
				className="relative border-b-transparent font-medium"
			>
				<SelectValue />
			</SelectTrigger>
			<SelectContent
				className="flex max-h-72 flex-col overflow-y-hidden **:[[role=listbox]]:min-h-0 **:[[role=listbox]]:overflow-y-auto"
				alignItemWithTrigger={false}
			>
				{options.map(option => (
					<SelectItem
						key={option.value}
						value={option.value}
						disabled={option.disabled}
					>
						{option.label}
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	);
};
