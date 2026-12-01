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
import { deleteClientNoteAction } from '@/server/clients/actions';
import { Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type DeleteNoteDialogProps = {
	noteId: string;
};

export const DeleteNoteDialog = ({ noteId }: DeleteNoteDialogProps) => {
	const [open, setOpen] = useState(false);
	const [isDeleting, startDeleting] = useTransition();

	const handleDelete = () =>
		startDeleting(async () => {
			const result = await deleteClientNoteAction({ noteId });

			if (result.ok) {
				toast.success('Note deleted');
				setOpen(false);
				return;
			}

			if (result.error === 'NOTE_NOT_FOUND') {
				toast.error('This note no longer exists.');
				setOpen(false);
				return;
			}

			toast.error('Could not delete the note. Please try again.');
		});

	return (
		<AlertDialog
			open={open}
			onOpenChange={nextOpen => {
				if (!isDeleting) {
					setOpen(nextOpen);
				}
			}}
		>
			<AlertDialogTrigger
				render={
					<Button variant="destructive" size="sm">
						<Trash2 data-icon="inline-start" />
						Delete
					</Button>
				}
			/>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Delete note?</AlertDialogTitle>
					<AlertDialogDescription>
						This note will be deleted permanently. This cannot be undone.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel size="sm" disabled={isDeleting}>
						Cancel
					</AlertDialogCancel>
					<AlertDialogAction
						size="sm"
						variant="destructive"
						disabled={isDeleting}
						onClick={handleDelete}
					>
						{isDeleting && <Spinner />}
						Delete
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
