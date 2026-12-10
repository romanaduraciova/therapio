import {
	addDaysToKey,
	minutesSinceMidnight,
	parseDateKey,
	startOfWeekKey,
	toDateKey,
	toZoned,
	zonedTimeToUtc
} from '@/lib/datetime';
import {
	BLOCK_END_HOUR,
	BLOCK_GRID_MIN,
	BLOCK_START_HOUR
} from '@/modules/booking/constants';
import {
	type BlockFormInput,
	type BlockRangeInput,
	dateKeySchema
} from '@/modules/booking/schema';
import { format } from 'date-fns';
import { cs } from 'date-fns/locale';

export const CALENDAR_START_HOUR = BLOCK_START_HOUR;
export const CALENDAR_END_HOUR = BLOCK_END_HOUR;

export const calendarHours = Array.from(
	{ length: CALENDAR_END_HOUR - CALENDAR_START_HOUR },
	(_, index) => CALENDAR_START_HOUR + index
);

const toTimeKey = (minutes: number) => {
	const hours = Math.floor(minutes / 60);
	const rest = minutes % 60;
	return `${String(hours).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
};

export const timeOptions = Array.from(
	{
		length:
			((CALENDAR_END_HOUR - CALENDAR_START_HOUR) * 60) / BLOCK_GRID_MIN + 1
	},
	(_, index) => toTimeKey(CALENDAR_START_HOUR * 60 + index * BLOCK_GRID_MIN)
);

export const blockFormToRange = ({
	date,
	startTime,
	endTime
}: BlockFormInput): BlockRangeInput => {
	const [year, month, day] = date.split('-').map(Number);
	const [startHour, startMinute] = startTime.split(':').map(Number);
	const [endHour, endMinute] = endTime.split(':').map(Number);

	return {
		startsAt: zonedTimeToUtc(year, month, day, startHour, startMinute),
		endsAt: zonedTimeToUtc(year, month, day, endHour, endMinute)
	};
};

export const rangeToBlockForm = ({
	startsAt,
	endsAt
}: BlockRangeInput): BlockFormInput => ({
	date: toDateKey(startsAt),
	startTime: toTimeKey(minutesSinceMidnight(startsAt)),
	endTime: toTimeKey(minutesSinceMidnight(endsAt))
});

export const resolveWeekStart = (week: unknown, todayKey: string) => {
	const requested = dateKeySchema.safeParse(week);
	return startOfWeekKey(requested.success ? requested.data : todayKey);
};

export const weekDays = (weekStart: string) =>
	Array.from({ length: 7 }, (_, index) => addDaysToKey(weekStart, index));

export const formatWeekLabel = (weekStart: string) => {
	const first = toZoned(parseDateKey(weekStart));
	const last = toZoned(parseDateKey(addDaysToKey(weekStart, 6)));

	if (first.getFullYear() !== last.getFullYear()) {
		return `${format(first, 'd. M. yyyy')} – ${format(last, 'd. M. yyyy')}`;
	}

	if (first.getMonth() !== last.getMonth()) {
		return `${format(first, 'd. M.')} – ${format(last, 'd. M. yyyy')}`;
	}

	return `${format(first, 'd.')}–${format(last, 'd. M. yyyy')}`;
};

export const formatDayHeader = (dateKey: string) => {
	const date = toZoned(parseDateKey(dateKey));
	return {
		weekday: format(date, 'EEEEEE', { locale: cs }),
		day: format(date, 'd')
	};
};
