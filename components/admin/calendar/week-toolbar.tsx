import { Button } from '@/components/ui/button';
import { addDaysToKey } from '@/lib/datetime';
import { formatWeekLabel } from '@/modules/booking/availability';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode } from 'react';

type WeekToolbarProps = {
	weekStart: string;
	basePath: string;
	children?: ReactNode;
};

export const WeekToolbar = ({
	weekStart,
	basePath,
	children
}: WeekToolbarProps) => {
	const weekHref = (start: string) => `${basePath}?tyden=${start}`;

	return (
		<div className="flex flex-wrap items-center justify-between gap-4">
			<div className="flex items-center gap-2">
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Předchozí týden"
					nativeButton={false}
					render={
						<Link href={weekHref(addDaysToKey(weekStart, -7))} scroll={false} />
					}
				>
					<ChevronLeft />
				</Button>
				<Button
					variant="outline"
					size="icon-sm"
					aria-label="Další týden"
					nativeButton={false}
					render={
						<Link href={weekHref(addDaysToKey(weekStart, 7))} scroll={false} />
					}
				>
					<ChevronRight />
				</Button>
				<Button
					variant="outline"
					size="sm"
					nativeButton={false}
					render={<Link href={basePath} scroll={false} />}
				>
					Dnes
				</Button>
				<h2 className="ml-2 text-lg font-semibold">
					{formatWeekLabel(weekStart)}
				</h2>
			</div>

			{children}
		</div>
	);
};
