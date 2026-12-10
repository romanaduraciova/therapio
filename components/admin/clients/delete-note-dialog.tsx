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
				toast.success('Poznámka byla smazána');
				setOpen(false);
				return;
			}

			if (result.error === 'NOTE_NOT_FOUND') {
				toast.error('Tato poznámka už neexistuje.');
				setOpen(false);
				return;
			}

			toast.error('Poznámku se nepodařilo smazat. Zkuste to prosím znovu.');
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
						Smazat
					</Button>
				}
			/>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>Smazat poznámku?</AlertDialogTitle>
					<AlertDialogDescription>
						Poznámka bude trvale smazána. Tuto akci nelze vrátit zpět.
					</AlertDialogDescription>
				</AlertDialogHeader>
				<AlertDialogFooter>
					<AlertDialogCancel size="sm" disabled={isDeleting}>
						Zrušit
					</AlertDialogCancel>
					<AlertDialogAction
						size="sm"
						variant="destructive"
						disabled={isDeleting}
						onClick={handleDelete}
					>
						{isDeleting && <Spinner />}
						Smazat
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
