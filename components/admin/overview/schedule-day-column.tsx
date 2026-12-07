import { gridOffset, toRem } from '@/components/admin/calendar/week-calendar';
import { type Status } from '@/db/schema/booking';
import { formatTime, minutesSinceMidnight } from '@/lib/datetime';
import { type TherapistSchedule } from '@/server/bookings/queries';
import { cn } from 'cn';
import Link from 'next/link';

export const bookingStyles: Record<Status, string> = {
	pending: 'border-warning bg-background text-warning',
	confirmed: 'border-primary bg-primary text-primary-foreground',
	completed: 'border-muted bg-muted text-muted-foreground',
	cancelled: 'border-dashed bg-background text-muted-foreground line-through'
};

export const availabilityStyle =
	'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/50';

const position = (startsAt: Date, endsAt: Date) => {
	const start = minutesSinceMidnight(startsAt);
	const end = minutesSinceMidnight(endsAt);
	return { top: gridOffset(start), height: toRem(end - start) };
};

export const ScheduleDayColumn = ({
	blocks
}: {
	blocks: TherapistSchedule;
}) => {
	const bookings = blocks.flatMap(block => block.bookings);
	// draw cancelled bookings first so a new booking in the same slot stays on top
	const sorted = [
		...bookings.filter(booking => booking.status === 'cancelled'),
		...bookings.filter(booking => booking.status !== 'cancelled')
	];

	return (
		<>
			{blocks.map(block => (
				<div
					key={block.id}
					className={cn('absolute inset-x-0 border-y', availabilityStyle)}
					style={position(block.startsAt, block.endsAt)}
				/>
			))}

			{sorted.map(booking => {
				const minutes =
					(booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000;

				return (
					<Link
						key={booking.id}
						href={`/admin/clients/${booking.client.id}`}
						title={booking.client.name}
						className={cn(
							'absolute inset-x-1 flex overflow-hidden rounded-md border px-1.5 text-xs leading-tight hover:opacity-80',
							minutes < 45 ? 'items-center gap-1' : 'flex-col py-1',
							bookingStyles[booking.status]
						)}
						style={position(booking.startsAt, booking.endsAt)}
					>
						<span className="shrink-0 font-semibold">
							{formatTime(booking.startsAt)}
						</span>
						<span className="truncate">{booking.client.name}</span>
					</Link>
				);
			})}
		</>
	);
};
