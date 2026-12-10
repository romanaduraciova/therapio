'use client';

import { blockErrorMessage } from '@/components/admin/availability/block-form';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { deleteAvailabilityBlockAction } from '@/server/bookings/availability-actions';
import { Trash2 } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';

type DeleteBlockButtonProps = {
	blockId: string;
	disabled: boolean;
	onDeleted: () => void;
};

export const DeleteBlockButton = ({
	blockId,
	disabled,
	onDeleted
}: DeleteBlockButtonProps) => {
	const [isPending, startTransition] = useTransition();

	const onClick = () =>
		startTransition(async () => {
			const result = await deleteAvailabilityBlockAction({ blockId });

			if (!result.ok) {
				toast.error(blockErrorMessage(result.error));
				return;
			}

			toast.success('Blok byl smazán');
			onDeleted();
		});

	return (
		<Button
			type="button"
			variant="destructive"
			size="sm"
			disabled={disabled || isPending}
			onClick={onClick}
		>
			{isPending ? <Spinner /> : <Trash2 />}
			Smazat
		</Button>
	);
};
