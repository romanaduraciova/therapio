import { DayColumn, toRem } from '@/components/admin/availability/day-column';
import { WeekToolbar } from '@/components/admin/availability/week-toolbar';
import { toDateKey } from '@/lib/datetime';
import {
	CALENDAR_START_HOUR,
	calendarHours,
	formatDayHeader,
	weekDays
} from '@/modules/booking/availability';
import { type TherapistSchedule } from '@/server/bookings/queries';
import { cn } from 'cn';

type AvailabilityCalendarProps = {
	weekStart: string;
	todayKey: string;
	now: number;
	blocks: TherapistSchedule;
};

export const AvailabilityCalendar = ({
	weekStart,
	todayKey,
	now,
	blocks
}: AvailabilityCalendarProps) => {
	const days = weekDays(weekStart);

	return (
		<div className="flex flex-col gap-6">
			<WeekToolbar weekStart={weekStart} todayKey={todayKey} />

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
						<DayColumn
							key={day}
							blocks={blocks.filter(block => toDateKey(block.startsAt) === day)}
							now={now}
						/>
					))}
				</div>
			</div>

			{blocks.length === 0 && (
				<p className="text-muted-foreground text-center text-sm">
					No availability this week.
				</p>
			)}
		</div>
	);
};
