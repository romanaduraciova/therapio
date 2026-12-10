import { AddBlockDialog } from '@/components/admin/availability/add-block-dialog';
import { DayColumn } from '@/components/admin/availability/day-column';
import { WeekCalendar } from '@/components/admin/calendar/week-calendar';
import { toDateKey } from '@/lib/datetime';
import { type TherapistSchedule } from '@/server/bookings/queries';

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
}: AvailabilityCalendarProps) => (
	<div className="flex flex-col gap-6">
		<WeekCalendar
			weekStart={weekStart}
			todayKey={todayKey}
			basePath="/admin/dostupnost"
			actions={<AddBlockDialog todayKey={todayKey} />}
			renderDay={day => (
				<DayColumn
					blocks={blocks.filter(block => toDateKey(block.startsAt) === day)}
					now={now}
				/>
			)}
		/>

		{blocks.length === 0 && (
			<p className="text-muted-foreground text-center text-sm">
				Tento týden nemáte vypsanou žádnou dostupnost.
			</p>
		)}
	</div>
);
