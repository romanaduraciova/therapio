import { EditBlockDialog } from '@/components/admin/availability/edit-block-dialog';
import { formatTime, minutesSinceMidnight } from '@/lib/datetime';
import {
	CALENDAR_START_HOUR,
	calendarHours,
	rangeToBlockForm
} from '@/modules/booking/availability';
import { type TherapistSchedule } from '@/server/bookings/queries';
import { cn } from 'cn';

type Block = TherapistSchedule[number];
type Booking = Block['bookings'][number];

const HOUR_HEIGHT_REM = 3.5;

export const toRem = (minutes: number) =>
	`${(minutes / 60) * HOUR_HEIGHT_REM}rem`;

const BookingChip = ({
	booking,
	blockStart
}: {
	booking: Booking;
	blockStart: number;
}) => {
	const start = minutesSinceMidnight(booking.startsAt);
	const end = minutesSinceMidnight(booking.endsAt);

	return (
		<span
			className={cn(
				'absolute inset-x-1.5 truncate px-2 py-1 text-left text-xs leading-tight font-semibold',
				booking.status === 'pending'
					? 'border border-dashed border-emerald-600 bg-emerald-100 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-900 dark:text-emerald-50'
					: 'bg-emerald-400 text-emerald-950 dark:bg-emerald-600 dark:text-white'
			)}
			style={{ top: toRem(start - blockStart), height: toRem(end - start) }}
			title={`${booking.client.name} · ${booking.bookingType.name}`}
		>
			{formatTime(booking.startsAt)}{' '}
			{booking.status === 'pending' ? 'pending' : 'booked'}
			<span className="font-normal"> · {booking.client.name}</span>
		</span>
	);
};

const BlockCard = ({ block, now }: { block: Block; now: number }) => {
	const start = minutesSinceMidnight(block.startsAt);
	const end = minutesSinceMidnight(block.endsAt);
	const isPast = block.startsAt.getTime() <= now;

	const card = (
		<button
			type="button"
			disabled={isPast}
			className={cn(
				'absolute inset-x-1 border border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100',
				isPast
					? 'opacity-60'
					: 'cursor-pointer hover:bg-emerald-100 dark:hover:bg-emerald-900'
			)}
			style={{
				top: toRem(start - CALENDAR_START_HOUR * 60),
				height: toRem(end - start)
			}}
		>
			{block.bookings.map(booking => (
				<BookingChip key={booking.id} booking={booking} blockStart={start} />
			))}
			<span className="absolute bottom-1 left-2 text-xs font-semibold">
				{formatTime(block.startsAt)} – {formatTime(block.endsAt)}
			</span>
		</button>
	);

	if (isPast) {
		return card;
	}

	return (
		<EditBlockDialog
			blockId={block.id}
			values={rangeToBlockForm(block)}
			hasBookings={block.bookings.length > 0}
			trigger={card}
		/>
	);
};

type DayColumnProps = {
	blocks: Block[];
	now: number;
};

export const DayColumn = ({ blocks, now }: DayColumnProps) => (
	<div className="relative overflow-hidden border-l">
		{calendarHours.map(hour => (
			<div
				key={hour}
				className="border-t first:border-t-0"
				style={{ height: toRem(60) }}
			/>
		))}

		{blocks.map(block => (
			<BlockCard key={block.id} block={block} now={now} />
		))}
	</div>
);
