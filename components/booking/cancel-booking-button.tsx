'use client';

import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger
} from '@/components/ui/tooltip';
import { BookingActionError, useCancelBooking } from '@/modules/booking/api';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

type CancelBookingButtonProps = {
	bookingId: string;
	canCancel: boolean;
};

export const CancelBookingButton = ({
	bookingId,
	canCancel
}: CancelBookingButtonProps) => {
	const router = useRouter();
	const cancelBooking = useCancelBooking();
	const [open, setOpen] = useState(false);

	if (!canCancel) {
		return (
			<Tooltip>
				<TooltipTrigger
					render={
						<Button
							variant="outline"
							disabled
							focusableWhenDisabled
							className="aria-disabled:opacity-50"
						/>
					}
				>
					Cancel
				</TooltipTrigger>
				<TooltipContent>
					You can cancel up to {CLIENT_CANCEL_DEADLINE_HOURS} hours before the
					start
				</TooltipContent>
			</Tooltip>
		);
	}

	const onError = (error: Error) => {
		const code = error instanceof BookingActionError ? error.code : undefined;

		switch (code) {
			case 'TOO_LATE_TO_CANCEL':
				toast.error('It is too late to cancel this booking', {
					description: `You can cancel up to ${CLIENT_CANCEL_DEADLINE_HOURS} hours before the start.`
				});
				router.refresh();
				break;
			case 'INVALID_STATUS':
			case 'BOOKING_NOT_FOUND':
				toast.error('This booking can no longer be cancelled');
				router.refresh();
				break;
			case 'UNAUTHORIZED':
				toast.error('You are signed out', {
					description: 'Please sign in again to cancel the booking.',
					action: {
						label: 'Sign in',
						onClick: () => router.push('/prihlaseni?navrat=%2Fmoje-rezervace')
					}
				});
				break;
			default:
				toast.error('Cancelling failed', {
					description: 'Something went wrong. Please try again.'
				});
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={nextOpen => !cancelBooking.isPending && setOpen(nextOpen)}
		>
			<DialogTrigger render={<Button variant="outline" />}>
				Cancel
			</DialogTrigger>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle>Cancel this booking?</DialogTitle>
					<DialogDescription>
						This cannot be undone. You will need to book a new session if you
						change your mind.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose
						render={<Button variant="outline" />}
						disabled={cancelBooking.isPending}
					>
						Keep booking
					</DialogClose>
					<Button
						variant="destructive"
						disabled={cancelBooking.isPending}
						onClick={() =>
							cancelBooking.mutate(
								{ bookingId },
								{
									onSuccess: () => toast.success('Booking cancelled'),
									onError,
									onSettled: () => setOpen(false)
								}
							)
						}
					>
						{cancelBooking.isPending && <Spinner />}
						Cancel booking
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
