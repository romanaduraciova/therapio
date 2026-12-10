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
				toast.success('Rezervace potvrzena');
			} else {
				toast.error(bookingErrorMessage(result.error));
			}
		});

	const decline = () =>
		startSaving(async () => {
			const result = await cancelBookingAction({ bookingId });
			if (result.ok) {
				toast.success('Rezervace zamítnuta');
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
							Zamítnout
						</Button>
					}
				/>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Zamítnout tuto rezervaci?</AlertDialogTitle>
						<AlertDialogDescription>
							Rezervace bude zrušena. Tuto akci nelze vrátit zpět.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm">Ponechat rezervaci</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							disabled={isSaving}
							onClick={decline}
						>
							Zamítnout
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
			<Button size="sm" disabled={isSaving} onClick={confirm}>
				<CheckIcon data-icon="inline-start" />
				Potvrdit
			</Button>
		</div>
	);
};
