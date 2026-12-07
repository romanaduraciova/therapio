import { WeekToolbar } from '@/components/admin/calendar/week-toolbar';
import {
	CALENDAR_START_HOUR,
	calendarHours,
	formatDayHeader,
	weekDays
} from '@/modules/booking/availability';
import { cn } from 'cn';
import { type ReactNode } from 'react';

const HOUR_HEIGHT_REM = 3.5;

export const toRem = (minutes: number) =>
	`${(minutes / 60) * HOUR_HEIGHT_REM}rem`;

export const gridOffset = (minutes: number) =>
	toRem(minutes - CALENDAR_START_HOUR * 60);

type WeekCalendarProps = {
	weekStart: string;
	todayKey: string;
	basePath: string;
	actions?: ReactNode;
	renderDay: (day: string) => ReactNode;
};

export const WeekCalendar = ({
	weekStart,
	todayKey,
	basePath,
	actions,
	renderDay
}: WeekCalendarProps) => {
	const days = weekDays(weekStart);

	return (
		<div className="flex flex-col gap-6">
			<WeekToolbar weekStart={weekStart} basePath={basePath}>
				{actions}
			</WeekToolbar>

			<div className="overflow-x-auto border">
				<div className="grid min-w-3xl grid-cols-[3.5rem_repeat(7,minmax(0,1fr))]">
					<div className="border-b" />
					{days.map(day => {
						const { weekday, day: dayNumber } = formatDayHeader(day);
						const isToday = day === todayKey;

						return (
							<div
								key={day}
								className={cn(
									'flex flex-col items-center border-b border-l py-2',
									isToday && 'bg-primary/10'
								)}
							>
								<span className="text-muted-foreground text-xs">{weekday}</span>
								<span className="text-lg font-semibold">{dayNumber}</span>
							</div>
						);
					})}

					<div className="relative">
						{calendarHours.map(hour => (
							<span
								key={hour}
								className="text-muted-foreground absolute right-2 text-xs"
								style={{ top: toRem((hour - CALENDAR_START_HOUR) * 60) }}
							>
								{hour}:00
							</span>
						))}
					</div>

					{days.map(day => (
						<div key={day} className="relative overflow-hidden border-l">
							{calendarHours.map(hour => (
								<div
									key={hour}
									className="border-t first:border-t-0"
									style={{ height: toRem(60) }}
								/>
							))}
							{renderDay(day)}
						</div>
					))}
				</div>
			</div>
		</div>
	);
};
