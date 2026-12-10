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
					Zrušit
				</TooltipTrigger>
				<TooltipContent>
					Rezervaci můžete zrušit nejpozději {CLIENT_CANCEL_DEADLINE_HOURS}{' '}
					hodin před začátkem
				</TooltipContent>
			</Tooltip>
		);
	}

	const onError = (error: Error) => {
		const code = error instanceof BookingActionError ? error.code : undefined;

		switch (code) {
			case 'TOO_LATE_TO_CANCEL':
				toast.error('Na zrušení této rezervace je už pozdě', {
					description: `Rezervaci můžete zrušit nejpozději ${CLIENT_CANCEL_DEADLINE_HOURS} hodin před začátkem.`
				});
				router.refresh();
				break;
			case 'INVALID_STATUS':
			case 'BOOKING_NOT_FOUND':
				toast.error('Tuto rezervaci už nelze zrušit');
				router.refresh();
				break;
			case 'UNAUTHORIZED':
				toast.error('Byli jste odhlášeni', {
					description: 'Pro zrušení rezervace se prosím znovu přihlaste.',
					action: {
						label: 'Přihlásit se',
						onClick: () => router.push('/prihlaseni?navrat=%2Fmoje-rezervace')
					}
				});
				break;
			default:
				toast.error('Zrušení se nezdařilo', {
					description: 'Něco se pokazilo. Zkuste to prosím znovu.'
				});
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={nextOpen => !cancelBooking.isPending && setOpen(nextOpen)}
		>
			<DialogTrigger render={<Button variant="outline" />}>
				Zrušit
			</DialogTrigger>
			<DialogContent showCloseButton={false}>
				<DialogHeader>
					<DialogTitle>Zrušit tuto rezervaci?</DialogTitle>
					<DialogDescription>
						Tuto akci nelze vrátit zpět. Pokud si to rozmyslíte, budete si muset
						rezervovat nové sezení.
					</DialogDescription>
				</DialogHeader>
				<DialogFooter>
					<DialogClose
						render={<Button variant="outline" />}
						disabled={cancelBooking.isPending}
					>
						Ponechat rezervaci
					</DialogClose>
					<Button
						variant="destructive"
						disabled={cancelBooking.isPending}
						onClick={() =>
							cancelBooking.mutate(
								{ bookingId },
								{
									onSuccess: () => toast.success('Rezervace byla zrušena'),
									onError,
									onSettled: () => setOpen(false)
								}
							)
						}
					>
						{cancelBooking.isPending && <Spinner />}
						Zrušit rezervaci
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
