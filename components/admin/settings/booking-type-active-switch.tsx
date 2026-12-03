'use client';

import { Switch } from '@/components/ui/switch';
import { setBookingTypeActiveAction } from '@/server/settings/actions';
import { useOptimistic, useTransition } from 'react';
import { toast } from 'sonner';

type BookingTypeActiveSwitchProps = {
	bookingTypeId: string;
	name: string;
	active: boolean;
};

export const BookingTypeActiveSwitch = ({
	bookingTypeId,
	name,
	active
}: BookingTypeActiveSwitchProps) => {
	const [isPending, startTransition] = useTransition();
	const [optimisticActive, setOptimisticActive] = useOptimistic(active);

	const onCheckedChange = (checked: boolean) =>
		startTransition(async () => {
			setOptimisticActive(checked);

			const result = await setBookingTypeActiveAction({
				bookingTypeId,
				active: checked
			});

			if (!result.ok) {
				toast.error('Could not update the session type. Please try again.');
				return;
			}

			toast.success(
				checked ? 'Session type activated' : 'Session type deactivated'
			);
		});

	return (
		<Switch
			checked={optimisticActive}
			onCheckedChange={onCheckedChange}
			disabled={isPending}
			aria-label={`${name} active`}
		/>
	);
};
