'use client';

import {
	BlockForm,
	blockErrorMessage
} from '@/components/admin/availability/block-form';
import { DeleteBlockButton } from '@/components/admin/availability/delete-block-button';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/components/ui/dialog';
import { blockFormToRange } from '@/modules/booking/availability';
import { type BlockFormInput } from '@/modules/booking/schema';
import { updateAvailabilityBlockAction } from '@/server/bookings/availability-actions';
import { type ReactElement, useState } from 'react';
import { toast } from 'sonner';

type EditBlockDialogProps = {
	blockId: string;
	values: BlockFormInput;
	hasBookings: boolean;
	trigger: ReactElement;
};

export const EditBlockDialog = ({
	blockId,
	values,
	hasBookings,
	trigger
}: EditBlockDialogProps) => {
	const [open, setOpen] = useState(false);

	const onSubmit = async (newValues: BlockFormInput) => {
		const result = await updateAvailabilityBlockAction({
			blockId,
			...blockFormToRange(newValues)
		});

		if (!result.ok) {
			toast.error(blockErrorMessage(result.error));
			return;
		}

		toast.success('Blok byl upraven');
		setOpen(false);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger render={trigger} />
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Upravit blok</DialogTitle>
					{hasBookings && (
						<DialogDescription>
							Tento blok má rezervace. Můžete změnit jeho rozsah kolem nich, ale
							nelze ho smazat.
						</DialogDescription>
					)}
				</DialogHeader>

				<BlockForm
					defaultValues={values}
					submitLabel="Uložit"
					onSubmit={onSubmit}
				>
					<DeleteBlockButton
						blockId={blockId}
						disabled={hasBookings}
						onDeleted={() => setOpen(false)}
					/>
				</BlockForm>
			</DialogContent>
		</Dialog>
	);
};
