'use client';

import {
	BlockForm,
	blockErrorMessage
} from '@/components/admin/availability/block-form';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/components/ui/dialog';
import { blockFormToRange } from '@/modules/booking/availability';
import { type BlockFormInput } from '@/modules/booking/schema';
import { createAvailabilityBlockAction } from '@/server/bookings/availability-actions';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

export const AddBlockDialog = ({ todayKey }: { todayKey: string }) => {
	const [open, setOpen] = useState(false);

	const onSubmit = async (values: BlockFormInput) => {
		const result = await createAvailabilityBlockAction(
			blockFormToRange(values)
		);

		if (!result.ok) {
			toast.error(blockErrorMessage(result.error));
			return;
		}

		toast.success('Block added');
		setOpen(false);
	};

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger
				render={
					<Button size="sm">
						<Plus /> Add block
					</Button>
				}
			/>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>Add block</DialogTitle>
				</DialogHeader>

				<BlockForm
					defaultValues={{
						date: todayKey,
						startTime: '09:00',
						endTime: '13:00'
					}}
					submitLabel="Add block"
					onSubmit={onSubmit}
				/>
			</DialogContent>
		</Dialog>
	);
};
