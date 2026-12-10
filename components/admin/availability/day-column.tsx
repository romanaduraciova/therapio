import { EditBlockDialog } from '@/components/admin/availability/edit-block-dialog';
import { gridOffset, toRem } from '@/components/admin/calendar/week-calendar';
import { formatDate, formatTime, minutesSinceMidnight } from '@/lib/datetime';
import { rangeToBlockForm } from '@/modules/booking/availability';
import { type TherapistSchedule } from '@/server/bookings/queries';
import { cn } from 'cn';

type Block = TherapistSchedule[number];
type Booking = Block['bookings'][number];

const BookingChip = ({
	booking,
	fillsBlock
}: {
	booking: Booking;
	fillsBlock: boolean;
}) => {
	const start = minutesSinceMidnight(booking.startsAt);
	const end = minutesSinceMidnight(booking.endsAt);

	return (
		<span
			className={cn(
				'absolute truncate bg-green-400 px-1.5 py-1 text-left text-xs leading-tight font-semibold text-green-950 dark:bg-green-500',
				fillsBlock ? 'inset-x-1 rounded-lg' : 'inset-x-2.5 rounded-md'
			)}
			style={
				fillsBlock
					? { top: gridOffset(start), height: toRem(end - start) }
					: {
							top: `calc(${gridOffset(start)} + 1px)`,
							height: `calc(${toRem(end - start)} - 2px)`
						}
			}
			title={`${booking.client.name} · ${booking.bookingType.name}`}
		>
			{formatTime(booking.startsAt)} rezervováno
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
			aria-label={`Dostupnost ${formatDate(block.startsAt)}, ${formatTime(block.startsAt)} – ${formatTime(block.endsAt)}`}
			className={cn(
				'absolute inset-x-1 rounded-lg border border-green-300 bg-green-100 dark:border-green-800 dark:bg-green-950',
				isPast
					? 'opacity-60'
					: 'cursor-pointer hover:bg-green-200/70 dark:hover:bg-green-900'
			)}
			style={{ top: gridOffset(start), height: toRem(end - start) }}
		/>
	);

	if (isPast) {
		return card;
	}

	return (
		<EditBlockDialog
			blockId={block.id}
			values={rangeToBlockForm(block)}
			hasBookings={block.hasBookings}
			trigger={card}
		/>
	);
};

type DayColumnProps = {
	blocks: Block[];
	now: number;
};

export const DayColumn = ({ blocks, now }: DayColumnProps) => (
	<>
		{blocks
			.filter(
				block =>
					!block.bookings.some(
						booking =>
							booking.status === 'pending' &&
							booking.startsAt <= block.startsAt &&
							booking.endsAt >= block.endsAt
					)
			)
			.map(block => (
				<BlockCard key={block.id} block={block} now={now} />
			))}

		{blocks
			.flatMap(block => block.bookings)
			.filter(
				booking =>
					booking.status === 'confirmed' || booking.status === 'completed'
			)
			.map(booking => (
				<BookingChip
					key={booking.id}
					booking={booking}
					fillsBlock={
						!blocks.some(
							block =>
								block.startsAt <= booking.startsAt &&
								block.endsAt >= booking.endsAt &&
								block.endsAt.getTime() - block.startsAt.getTime() >
									booking.endsAt.getTime() - booking.startsAt.getTime()
						)
					}
				/>
			))}
	</>
);
