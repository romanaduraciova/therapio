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
				toast.error(
					'Typ sezení se nepodařilo upravit. Zkuste to prosím znovu.'
				);
				return;
			}

			toast.success(
				checked ? 'Typ sezení byl aktivován' : 'Typ sezení byl deaktivován'
			);
		});

	return (
		<Switch
			checked={optimisticActive}
			onCheckedChange={onCheckedChange}
			disabled={isPending}
			aria-label={`${name} – aktivní`}
		/>
	);
};
