'use client';

import { bookingColumns } from '@/components/admin/bookings/booking-columns';
import { statusBadges } from '@/components/booking/status-badge';
import { DataTable } from '@/components/table/data-table';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
	Popover,
	PopoverContent,
	PopoverTrigger
} from '@/components/ui/popover';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import {
	APP_TIME_ZONE,
	addDaysToKey,
	formatDate,
	monthRange,
	parseDateKey,
	toDateKey,
	toMonthKey
} from '@/lib/datetime';
import { status as statuses } from '@/modules/booking/constants';
import type { BookingStatus } from '@/modules/booking/status';
import type { AdminBookings } from '@/server/bookings/queries';
import { CalendarIcon } from 'lucide-react';
import { useState } from 'react';

type DateRange = { from?: string; to?: string };

const ALL = 'all';

const statusItems = [
	{ value: ALL, label: 'Status: All' },
	...statuses.map(status => ({
		value: status,
		label: `Status: ${statusBadges[status].label}`
	}))
];

const currentMonth = (): DateRange => {
	const { from, to } = monthRange(toMonthKey(new Date()));
	return { from: toDateKey(from), to: addDaysToKey(toDateKey(to), -1) };
};

const formatRange = ({ from, to }: DateRange) => {
	if (!from) {
		return 'All dates';
	}

	const start = formatDate(parseDateKey(from));
	return !to || to === from
		? start
		: `${start} – ${formatDate(parseDateKey(to))}`;
};

const isInRange = (date: Date, { from, to }: DateRange) => {
	const key = toDateKey(date);
	return !from || (key >= from && key <= (to ?? from));
};

const DateRangeFilter = ({
	value,
	onChange
}: {
	value: DateRange;
	onChange: (value: DateRange) => void;
}) => (
	<Popover>
		<PopoverTrigger
			render={
				<Button
					variant="outline"
					className="text-sm font-normal tracking-normal normal-case"
				>
					<CalendarIcon />
					{formatRange(value)}
				</Button>
			}
		/>
		<PopoverContent className="w-auto p-0" align="start">
			<Calendar
				mode="range"
				timeZone={APP_TIME_ZONE}
				weekStartsOn={1}
				defaultMonth={value.from ? parseDateKey(value.from) : undefined}
				selected={{
					from: value.from ? parseDateKey(value.from) : undefined,
					to: value.to ? parseDateKey(value.to) : undefined
				}}
				onSelect={range =>
					onChange({
						from: range?.from ? toDateKey(range.from) : undefined,
						to: range?.to ? toDateKey(range.to) : undefined
					})
				}
			/>
			<div className="flex justify-end border-t p-2">
				<Button variant="ghost" size="sm" onClick={() => onChange({})}>
					All dates
				</Button>
			</div>
		</PopoverContent>
	</Popover>
);

type BookingsTableProps = {
	bookings?: AdminBookings;
	isLoading?: boolean;
};

export const BookingsTable = ({
	bookings = [],
	isLoading = false
}: BookingsTableProps) => {
	const [status, setStatus] = useState<BookingStatus | typeof ALL>(ALL);
	const [range, setRange] = useState(currentMonth);

	const filtered = bookings.filter(
		booking =>
			(status === ALL || booking.status === status) &&
			isInRange(booking.startsAt, range)
	);

	return (
		<DataTable
			columns={bookingColumns}
			data={filtered}
			isLoading={isLoading}
			empty="No bookings match the filters"
			searchLabel="Search by client name"
			toolbar={
				<>
					<Select
						items={statusItems}
						value={status}
						onValueChange={value => setStatus(value ?? ALL)}
					>
						<SelectTrigger aria-label="Filter by status" className="w-56">
							<SelectValue />
						</SelectTrigger>
						<SelectContent>
							{statusItems.map(item => (
								<SelectItem key={item.value} value={item.value}>
									{item.label}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
					<DateRangeFilter value={range} onChange={setRange} />
				</>
			}
		/>
	);
};
