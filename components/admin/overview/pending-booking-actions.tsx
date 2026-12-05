'use client';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import {
	cancelBookingAction,
	confirmBookingAction
} from '@/server/bookings/actions';
import { CheckIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type PendingBookingActionsProps = {
	bookingId: string;
};

export const PendingBookingActions = ({
	bookingId
}: PendingBookingActionsProps) => {
	const router = useRouter();
	const [declineOpen, setDeclineOpen] = useState(false);
	const [isConfirming, startConfirming] = useTransition();
	const [isDeclining, startDeclining] = useTransition();
	const isSaving = isConfirming || isDeclining;

	const handleResult = (
		result: Awaited<ReturnType<typeof confirmBookingAction>>,
		successMessage: string
	) => {
		if (result.ok) {
			toast.success(successMessage);
			return;
		}

		if (
			result.error === 'INVALID_STATUS' ||
			result.error === 'BOOKING_NOT_FOUND'
		) {
			toast.error('This booking has already changed.');
			router.refresh();
			return;
		}

		toast.error('Something went wrong. Please try again.');
	};

	const handleConfirm = () =>
		startConfirming(async () => {
			handleResult(
				await confirmBookingAction({ bookingId }),
				'Booking confirmed'
			);
		});

	const handleDecline = () =>
		startDeclining(async () => {
			handleResult(
				await cancelBookingAction({ bookingId }),
				'Booking declined'
			);
			setDeclineOpen(false);
		});

	return (
		<div className="flex shrink-0 gap-2">
			<AlertDialog
				open={declineOpen}
				onOpenChange={nextOpen => {
					if (!isDeclining) {
						setDeclineOpen(nextOpen);
					}
				}}
			>
				<AlertDialogTrigger
					render={
						<Button variant="outline" size="sm" disabled={isSaving}>
							Decline
						</Button>
					}
				/>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Decline this booking?</AlertDialogTitle>
						<AlertDialogDescription>
							The booking will be cancelled and the time becomes free again.
							This cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm" disabled={isDeclining}>
							Keep booking
						</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							disabled={isDeclining}
							onClick={handleDecline}
						>
							{isDeclining && <Spinner />}
							Decline
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<Button size="sm" disabled={isSaving} onClick={handleConfirm}>
				{isConfirming ? <Spinner /> : <CheckIcon data-icon="inline-start" />}
				Confirm
			</Button>
		</div>
	);
};
