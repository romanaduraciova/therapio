'use client';

import { bookingErrorMessage } from '@/components/admin/bookings/booking-error-message';
import { RescheduleDialog } from '@/components/admin/bookings/reschedule-dialog';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/datetime';
import { bookingKeys } from '@/modules/booking/api';
import type { BookingActionResult } from '@/modules/booking/schema';
import {
	cancelBookingAction,
	confirmBookingAction
} from '@/server/bookings/actions';
import type { AdminBookings } from '@/server/bookings/queries';
import { useQueryClient } from '@tanstack/react-query';
import {
	CalendarClock,
	Check,
	Ellipsis,
	SquareArrowOutUpRight,
	Video,
	X
} from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type Booking = AdminBookings[number];

type BookingActionDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	title: string;
	description: string;
	actionLabel: string;
	successMessage: string;
	destructive?: boolean;
	onAction: () => Promise<BookingActionResult>;
};

const BookingActionDialog = ({
	open,
	onOpenChange,
	title,
	description,
	actionLabel,
	successMessage,
	destructive = false,
	onAction
}: BookingActionDialogProps) => {
	const [isPending, startTransition] = useTransition();
	const queryClient = useQueryClient();

	const onClick = () =>
		startTransition(async () => {
			const result = await onAction();

			if (!result.ok) {
				toast.error(bookingErrorMessage(result.error));
				return;
			}

			toast.success(successMessage);
			await queryClient.invalidateQueries({
				queryKey: bookingKeys.freeSlotsAll
			});
			onOpenChange(false);
		});

	return (
		<AlertDialog
			open={open}
			onOpenChange={nextOpen => {
				if (!isPending) {
					onOpenChange(nextOpen);
				}
			}}
		>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel size="sm" disabled={isPending}>
						Zpět
					</AlertDialogCancel>
					<AlertDialogAction
						size="sm"
						variant={destructive ? 'destructive' : 'default'}
						disabled={isPending}
						onClick={onClick}
					>
						{isPending && <Spinner />}
						{actionLabel}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

export const BookingActionsCell = ({ booking }: { booking: Booking }) => {
	const [dialog, setDialog] = useState<'confirm' | 'cancel' | 'reschedule'>();
	const isActive =
		booking.status === 'pending' || booking.status === 'confirmed';
	const session = `${booking.bookingType.name} – ${booking.client.name}, ${formatDateTime(booking.startsAt)}`;

	const onOpenChange = (open: boolean) => {
		if (!open) {
			setDialog(undefined);
		}
	};

	return (
		<div className="flex justify-end">
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button variant="ghost" size="icon-sm" aria-label="Akce rezervace">
							<Ellipsis />
						</Button>
					}
				/>
				<DropdownMenuContent align="end" className="w-44">
					{booking.status === 'pending' && (
						<DropdownMenuItem onClick={() => setDialog('confirm')}>
							<Check />
							Potvrdit
						</DropdownMenuItem>
					)}
					{isActive && (
						<DropdownMenuItem onClick={() => setDialog('reschedule')}>
							<CalendarClock />
							Přesunout termín
						</DropdownMenuItem>
					)}
					{isActive && (
						<DropdownMenuItem
							variant="destructive"
							onClick={() => setDialog('cancel')}
						>
							<X />
							Zrušit rezervaci
						</DropdownMenuItem>
					)}
					{isActive && <DropdownMenuSeparator />}
					{booking.status === 'confirmed' && booking.videoUrl && (
						<DropdownMenuItem
							render={<Link href={booking.videoUrl} target="_blank" />}
						>
							<Video />
							Videohovor
						</DropdownMenuItem>
					)}
					<DropdownMenuItem
						render={<Link href={`/admin/klienti/${booking.client.id}`} />}
					>
						<SquareArrowOutUpRight />
						Zobrazit klienta
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>

			<BookingActionDialog
				open={dialog === 'confirm'}
				onOpenChange={onOpenChange}
				title="Potvrdit rezervaci?"
				description={`${session}.`}
				actionLabel="Potvrdit"
				successMessage="Rezervace potvrzena"
				onAction={() => confirmBookingAction({ bookingId: booking.id })}
			/>
			<BookingActionDialog
				open={dialog === 'cancel'}
				onOpenChange={onOpenChange}
				title="Zrušit rezervaci?"
				description={`${session}. Tuto akci nelze vrátit zpět.`}
				actionLabel="Zrušit rezervaci"
				successMessage="Rezervace zrušena"
				destructive
				onAction={() => cancelBookingAction({ bookingId: booking.id })}
			/>
			{dialog === 'reschedule' && (
				<RescheduleDialog booking={booking} onOpenChange={onOpenChange} />
			)}
		</div>
	);
};
