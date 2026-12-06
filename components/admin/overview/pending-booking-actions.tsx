'use client';

import { bookingErrorMessage } from '@/components/admin/bookings/booking-error-message';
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
import {
	cancelBookingAction,
	confirmBookingAction
} from '@/server/bookings/actions';
import { CheckIcon } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';

export const PendingBookingActions = ({ bookingId }: { bookingId: string }) => {
	const [isSaving, startSaving] = useTransition();

	const confirm = () =>
		startSaving(async () => {
			const result = await confirmBookingAction({ bookingId });
			if (result.ok) {
				toast.success('Booking confirmed');
			} else {
				toast.error(bookingErrorMessage(result.error));
			}
		});

	const decline = () =>
		startSaving(async () => {
			const result = await cancelBookingAction({ bookingId });
			if (result.ok) {
				toast.success('Booking declined');
			} else {
				toast.error(bookingErrorMessage(result.error));
			}
		});

	return (
		<div className="flex gap-2">
			<AlertDialog>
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
							The booking will be cancelled. This cannot be undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm">Keep booking</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							disabled={isSaving}
							onClick={decline}
						>
							Decline
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<Button size="sm" disabled={isSaving} onClick={confirm}>
				<CheckIcon data-icon="inline-start" />
				Confirm
			</Button>
		</div>
	);
};
