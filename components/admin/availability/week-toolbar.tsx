import { AddBlockDialog } from '@/components/admin/availability/add-block-dialog';
import { Button } from '@/components/ui/button';
import { addDaysToKey } from '@/lib/datetime';
import { formatWeekLabel } from '@/modules/booking/availability';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const weekHref = (weekStart: string) => `/admin/availability?week=${weekStart}`;

type WeekToolbarProps = {
	weekStart: string;
	todayKey: string;
};

export const WeekToolbar = ({ weekStart, todayKey }: WeekToolbarProps) => (
	<div className="flex flex-wrap items-center justify-between gap-4">
		<div className="flex items-center gap-2">
			<Button
				variant="outline"
				size="icon-sm"
				aria-label="Previous week"
				nativeButton={false}
				render={<Link href={weekHref(addDaysToKey(weekStart, -7))} />}
			>
				<ChevronLeft />
			</Button>
			<Button
				variant="outline"
				size="icon-sm"
				aria-label="Next week"
				nativeButton={false}
				render={<Link href={weekHref(addDaysToKey(weekStart, 7))} />}
			>
				<ChevronRight />
			</Button>
			<Button
				variant="outline"
				size="sm"
				nativeButton={false}
				render={<Link href="/admin/availability" />}
			>
				Today
			</Button>
			<h2 className="ml-2 text-lg font-semibold">
				{formatWeekLabel(weekStart)}
			</h2>
		</div>

		<AddBlockDialog todayKey={todayKey} />
	</div>
);
