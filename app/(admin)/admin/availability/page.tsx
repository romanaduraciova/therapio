import { AvailabilityCalendar } from '@/components/admin/availability/availability-calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { addDaysToKey, startOfWeekKey, toDateKey } from '@/lib/datetime';
import { dateKeySchema } from '@/modules/booking/schema';
import { getTherapistSchedule } from '@/server/bookings/queries';
import type { Metadata } from 'next';
import { forbidden } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Availability' };

const AvailabilityWeek = async ({
	searchParams
}: Pick<PageProps<'/admin/availability'>, 'searchParams'>) => {
	const { week } = await searchParams;
	await connection();
	const now = new Date();
	const todayKey = toDateKey(now);
	const requested = dateKeySchema.safeParse(week);
	const weekStart = startOfWeekKey(
		requested.success ? requested.data : todayKey
	);

	const blocks = await getTherapistSchedule({
		from: weekStart,
		to: addDaysToKey(weekStart, 7)
	});

	if (!blocks) {
		forbidden();
	}

	return (
		<AvailabilityCalendar
			weekStart={weekStart}
			todayKey={todayKey}
			now={now.getTime()}
			blocks={blocks}
		/>
	);
};

const AvailabilityPage = ({
	searchParams
}: PageProps<'/admin/availability'>) => (
	<div className="flex flex-col gap-8">
		<div className="flex flex-col gap-2">
			<h1 className="font-heading text-4xl font-bold">Availability</h1>
			<p className="text-muted-foreground">
				Publish blocks of free time. Clients pick their slots inside them.
			</p>
		</div>
		<Suspense
			fallback={
				<div className="flex flex-col gap-6">
					<Skeleton className="h-9 w-full" />
					<Skeleton className="h-[38rem] w-full" />
				</div>
			}
		>
			<AvailabilityWeek searchParams={searchParams} />
		</Suspense>
	</div>
);

export default AvailabilityPage;
