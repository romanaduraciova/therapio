'use client';

import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger
} from '@/components/ui/tooltip';
import { BookingActionError, useCancelBooking } from '@/modules/booking/api';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import { useRouter } from 'next/navigation';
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
						onClick: () => router.push('/login?callbackUrl=%2Fbookings')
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
		<Button
			variant="outline"
			disabled={cancelBooking.isPending}
			onClick={() =>
				cancelBooking.mutate(
					{ bookingId },
					{
						onSuccess: () => toast.success('Booking cancelled'),
						onError
					}
				)
			}
		>
			{cancelBooking.isPending && <Spinner />}
			Cancel
		</Button>
	);
};
