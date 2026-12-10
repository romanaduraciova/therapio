'use client';

import { bookingErrorMessage } from '@/components/admin/bookings/booking-error-message';
import { SlotPicker } from '@/components/booking/slot-picker';
import {
	type BookingFormValues,
	bookingFormSchema
} from '@/components/booking/types';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/datetime';
import { bookingKeys } from '@/modules/booking/api';
import { rescheduleBookingAction } from '@/server/bookings/actions';
import type { AdminBookings } from '@/server/bookings/queries';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type RescheduleDialogProps = {
	booking: AdminBookings[number];
	onOpenChange: (open: boolean) => void;
};

export const RescheduleDialog = ({
	booking,
	onOpenChange
}: RescheduleDialogProps) => {
	const queryClient = useQueryClient();
	const form = useForm<BookingFormValues>({
		resolver: zodResolver(bookingFormSchema),
		defaultValues: { typeId: booking.bookingType.id, format: booking.format }
	});
	const { isSubmitting } = form.formState;

	const onSubmit = async ({ startsAt }: BookingFormValues) => {
		const result = await rescheduleBookingAction({
			bookingId: booking.id,
			startsAt
		});

		if (!result.ok) {
			toast.error(bookingErrorMessage(result.error));

			if (result.error === 'SLOT_UNAVAILABLE') {
				form.resetField('startsAt');
				await queryClient.invalidateQueries({
					queryKey: bookingKeys.freeSlotsAll
				});
			}
			return;
		}

		toast.success('Termín rezervace byl přesunut');
		await queryClient.invalidateQueries({ queryKey: bookingKeys.freeSlotsAll });
		onOpenChange(false);
	};

	return (
		<Dialog
			open
			onOpenChange={open => {
				if (!isSubmitting) {
					onOpenChange(open);
				}
			}}
		>
			<DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
				<DialogHeader>
					<DialogTitle>Přesunout termín rezervace</DialogTitle>
					<DialogDescription>
						{booking.bookingType.name} – {booking.client.name}, aktuálně{' '}
						{formatDateTime(booking.startsAt)}.
					</DialogDescription>
				</DialogHeader>
				<FormProvider {...form}>
					<form
						noValidate
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex flex-col gap-6"
					>
						<SlotPicker excludeBookingId={booking.id} showLeadTime={false} />
						<DialogFooter>
							<DialogClose
								render={<Button type="button" variant="outline" size="sm" />}
								disabled={isSubmitting}
							>
								Zpět
							</DialogClose>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Přesunout
							</Button>
						</DialogFooter>
					</form>
				</FormProvider>
			</DialogContent>
		</Dialog>
	);
};
