import { NewBookingDialog } from '@/components/admin/bookings/new-booking-dialog';
import { WeekCalendar } from '@/components/admin/calendar/week-calendar';
import { PendingBookingActions } from '@/components/admin/overview/pending-booking-actions';
import {
	ScheduleDayColumn,
	availabilityStyle,
	bookingStyles
} from '@/components/admin/overview/schedule-day-column';
import { statusBadges } from '@/components/booking/status-badge';
import { formatLabels } from '@/components/booking/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
	addDaysToKey,
	formatDate,
	formatDayLong,
	formatTime,
	toDateKey
} from '@/lib/datetime';
import { resolveWeekStart } from '@/modules/booking/availability';
import type { BookingStatus } from '@/modules/booking/status';
import {
	getActiveBookingTypes,
	getPendingBookings,
	getTherapistSchedule
} from '@/server/bookings/queries';
import { getClients } from '@/server/clients/queries';
import { getCalendarFeedSettings } from '@/server/settings/queries';
import { cn } from 'cn';
import { CalendarIcon, VideoIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Přehled' };

const Overview = async ({
	searchParams
}: Pick<PageProps<'/admin'>, 'searchParams'>) => {
	const { tyden } = await searchParams;
	await connection();
	const now = new Date();
	const todayKey = toDateKey(now);
	const weekStart = resolveWeekStart(tyden, todayKey);

	const [
		todayBlocks,
		weekBlocks,
		pending,
		clients,
		bookingTypes,
		calendarFeed
	] = await Promise.all([
		getTherapistSchedule({ from: todayKey, to: addDaysToKey(todayKey, 1) }),
		getTherapistSchedule({ from: weekStart, to: addDaysToKey(weekStart, 7) }),
		getPendingBookings(),
		getClients(),
		getActiveBookingTypes(),
		getCalendarFeedSettings()
	]);

	const feedUrl = calendarFeed.token
		? new URL(
				`/api/calendar/${calendarFeed.token}`,
				process.env.BETTER_AUTH_URL
			).toString()
		: null;

	const today = (todayBlocks ?? [])
		.flatMap(block => block.bookings)
		.filter(booking => booking.status !== 'cancelled');

	return (
		<div className="flex flex-col gap-10">
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div className="flex flex-col gap-2">
					<h1 className="font-heading text-4xl font-bold">Přehled</h1>
					<p className="text-muted-foreground">{formatDayLong(now)}</p>
				</div>
				<NewBookingDialog clients={clients} bookingTypes={bookingTypes} />
			</div>

			<section className="flex flex-col gap-2">
				<h2 className="font-heading text-xl font-bold">Dnes</h2>
				{today.length === 0 && (
					<p className="text-muted-foreground border-t py-4 text-sm">
						Dnes nemáte žádná sezení.
					</p>
				)}
				<ul className="flex flex-col">
					{today.map(booking => (
						<li
							key={booking.id}
							className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3"
						>
							<div className="flex w-28 flex-col items-start gap-1">
								<span className="font-semibold">
									{formatTime(booking.startsAt)} – {formatTime(booking.endsAt)}
								</span>
								{booking.startsAt <= now && now < booking.endsAt && (
									<Badge className="text-primary">Právě probíhá</Badge>
								)}
							</div>
							<div className="flex min-w-0 flex-1 flex-col gap-1">
								<Link
									href={`/admin/klienti/${booking.client.id}`}
									className="truncate font-semibold hover:underline"
								>
									{booking.client.name}
								</Link>
								<span className="text-muted-foreground text-sm">
									{booking.bookingType.name} · {formatLabels[booking.format]}
								</span>
							</div>
							{booking.status === 'confirmed' && booking.videoUrl && (
								<Button
									variant="outline"
									size="sm"
									nativeButton={false}
									render={<Link href={booking.videoUrl} target="_blank" />}
								>
									<VideoIcon data-icon="inline-start" />
									Videohovor
								</Button>
							)}
							{booking.status === 'pending' && (
								<Badge className="text-warning">Čeká</Badge>
							)}
							{booking.status === 'completed' && (
								<Badge className="text-success">Proběhlo</Badge>
							)}
						</li>
					))}
				</ul>
			</section>

			<section className="flex flex-col gap-2">
				<h2 className="font-heading text-xl font-bold">Čeká na potvrzení</h2>
				{pending.length === 0 && (
					<p className="text-muted-foreground border-t py-4 text-sm">
						Nic nečeká na potvrzení.
					</p>
				)}
				<ul className="flex flex-col">
					{pending.map(booking => (
						<li
							key={booking.id}
							className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3"
						>
							<div className="flex w-28 flex-col gap-1">
								<span className="font-semibold">
									{formatTime(booking.startsAt)}
								</span>
								<span className="text-muted-foreground text-sm">
									{formatDate(booking.startsAt)}
								</span>
							</div>
							<div className="flex min-w-0 flex-1 flex-col gap-1">
								<Link
									href={`/admin/klienti/${booking.client.id}`}
									className="truncate font-semibold hover:underline"
								>
									{booking.client.name}
								</Link>
								<span className="text-muted-foreground text-sm">
									{booking.bookingType.name} · {formatLabels[booking.format]}
								</span>
							</div>
							<PendingBookingActions bookingId={booking.id} />
						</li>
					))}
				</ul>
			</section>

			<section className="flex flex-col gap-4">
				<h2 className="font-heading text-xl font-bold">Tento týden</h2>
				<WeekCalendar
					weekStart={weekStart}
					todayKey={todayKey}
					basePath="/admin"
					actions={
						<Button
							variant="outline"
							size="sm"
							nativeButton={false}
							render={
								<Link
									href={
										feedUrl
											? feedUrl.replace(/^https?:/, 'webcal:')
											: '/admin/nastaveni'
									}
								/>
							}
						>
							<CalendarIcon data-icon="inline-start" />
							Přidat do kalendáře
						</Button>
					}
					renderDay={day => (
						<ScheduleDayColumn
							blocks={(weekBlocks ?? []).filter(
								block => toDateKey(block.startsAt) === day
							)}
						/>
					)}
				/>
				<ul className="text-muted-foreground flex flex-wrap gap-x-6 gap-y-2 text-sm">
					{Object.entries(bookingStyles).map(([status, className]) => (
						<li key={status} className="flex items-center gap-2">
							<span className={cn('size-3 rounded-sm border', className)} />
							{statusBadges[status as BookingStatus].label}
						</li>
					))}
					<li className="flex items-center gap-2">
						<span
							className={cn('size-3 rounded-sm border', availabilityStyle)}
						/>
						Dostupné
					</li>
				</ul>
			</section>
		</div>
	);
};

const AdminPage = ({ searchParams }: PageProps<'/admin'>) => (
	<Suspense fallback={<Skeleton className="h-screen w-full" />}>
		<Overview searchParams={searchParams} />
	</Suspense>
);

export default AdminPage;
