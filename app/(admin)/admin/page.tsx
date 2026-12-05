import { PendingBookingActions } from '@/components/admin/overview/pending-booking-actions';
import { formatLabels, statusBadges } from '@/components/booking/types';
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
import {
	getPendingBookings,
	getTherapistSchedule
} from '@/server/bookings/queries';
import { PlusIcon, VideoIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { forbidden } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Overview' };

const clientHref = (clientId: string) => `/admin/clients/${clientId}`;

const CurrentDate = async () => {
	await connection();
	return <p className="text-muted-foreground">{formatDayLong(new Date())}</p>;
};

const TodayAndPending = async () => {
	await connection();
	const now = new Date();
	const todayKey = toDateKey(now);

	const [schedule, pending] = await Promise.all([
		getTherapistSchedule({ from: todayKey, to: addDaysToKey(todayKey, 1) }),
		getPendingBookings()
	]);

	if (!schedule || !pending) {
		forbidden();
	}

	const today = schedule
		.flatMap(block => block.bookings)
		.filter(booking => booking.status !== 'cancelled');

	return (
		<>
			<section className="flex flex-col gap-2">
				<h2 className="font-heading text-xl font-bold">Today</h2>
				{today.length === 0 ? (
					<p className="text-muted-foreground border-t py-4 text-sm">
						No sessions today.
					</p>
				) : (
					<ul className="flex flex-col border-t">
						{today.map(booking => {
							const isNow = booking.startsAt <= now && now < booking.endsAt;
							const status = statusBadges[booking.status];

							return (
								<li
									key={booking.id}
									className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b py-3"
								>
									<div className="flex w-28 shrink-0 flex-col items-start gap-1">
										<span className="font-semibold">
											{formatTime(booking.startsAt)} –{' '}
											{formatTime(booking.endsAt)}
										</span>
										{isNow && <Badge className="text-primary">Now</Badge>}
									</div>
									<div className="flex min-w-0 flex-1 flex-col gap-1">
										<Link
											href={clientHref(booking.client.id)}
											className="truncate font-semibold hover:underline"
										>
											{booking.client.name}
										</Link>
										<span className="text-muted-foreground text-sm">
											{booking.bookingType.name} ·{' '}
											{formatLabels[booking.format]}
										</span>
									</div>
									{booking.status === 'confirmed' && booking.videoUrl && (
										<Button
											variant="outline"
											size="sm"
											nativeButton={false}
											render={
												<Link
													href={booking.videoUrl}
													target="_blank"
													rel="noreferrer"
												/>
											}
										>
											<VideoIcon data-icon="inline-start" />
											Video call
										</Button>
									)}
									{booking.status !== 'confirmed' && (
										<Badge
											className={
												booking.status === 'completed'
													? 'text-success'
													: status.className
											}
										>
											{status.label}
										</Badge>
									)}
								</li>
							);
						})}
					</ul>
				)}
			</section>

			<section className="flex flex-col gap-2">
				<h2 className="font-heading text-xl font-bold">
					Waiting for confirmation
				</h2>
				{pending.length === 0 ? (
					<p className="text-muted-foreground border-t py-4 text-sm">
						Nothing is waiting for confirmation.
					</p>
				) : (
					<ul className="flex flex-col border-t">
						{pending.map(booking => (
							<li
								key={booking.id}
								className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b py-3"
							>
								<div className="flex w-28 shrink-0 flex-col gap-1">
									<span className="font-semibold">
										{formatTime(booking.startsAt)}
									</span>
									<span className="text-muted-foreground text-sm">
										{toDateKey(booking.startsAt) === todayKey
											? 'Today'
											: formatDate(booking.startsAt)}
									</span>
								</div>
								<div className="flex min-w-0 flex-1 flex-col gap-1">
									<Link
										href={clientHref(booking.client.id)}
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
				)}
			</section>
		</>
	);
};

const AdminPage = () => (
	<div className="flex flex-col gap-10">
		<div className="flex flex-wrap items-start justify-between gap-4">
			<div className="flex flex-col gap-2">
				<h1 className="font-heading text-4xl font-bold">Overview</h1>
				<Suspense fallback={<Skeleton className="h-6 w-56" />}>
					<CurrentDate />
				</Suspense>
			</div>
			{/* TODO(#37): open the new booking form once booking management is merged */}
			<Button variant="outline" disabled>
				<PlusIcon data-icon="inline-start" />
				New booking
			</Button>
		</div>
		<Suspense
			fallback={
				<div className="flex flex-col gap-4">
					<Skeleton className="h-7 w-32" />
					<Skeleton className="h-32 w-full" />
					<Skeleton className="h-7 w-64" />
					<Skeleton className="h-32 w-full" />
				</div>
			}
		>
			<TodayAndPending />
		</Suspense>
	</div>
);

export default AdminPage;
