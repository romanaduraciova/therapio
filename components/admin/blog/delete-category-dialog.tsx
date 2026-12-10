'use client';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogOverlay,
	AlertDialogPortal,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { deleteCategoryAction } from '@/server/blog/actions';
import { Trash2 } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type DeleteCategoryDialogProps = {
	categoryId: string;
	name: string;
};

export const DeleteCategoryDialog = ({
	categoryId,
	name
}: DeleteCategoryDialogProps) => {
	const [open, setOpen] = useState(false);
	const [isDeleting, startDeleting] = useTransition();

	const handleDelete = () =>
		startDeleting(async () => {
			const result = await deleteCategoryAction({ categoryId });

			if (result.ok) {
				toast.success('Kategorie byla smazána');
				setOpen(false);
				return;
			}

			if (result.error === 'CATEGORY_NOT_FOUND') {
				toast.error('Tato kategorie už neexistuje.');
				setOpen(false);
				return;
			}

			toast.error('Kategorii se nepodařilo smazat. Zkuste to prosím znovu.');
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
					<Button variant="destructive" size="icon-sm" aria-label="Smazat">
						<Trash2 />
					</Button>
				}
			/>
			<AlertDialogPortal>
				<AlertDialogOverlay forceRender />
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Smazat kategorii?</AlertDialogTitle>
						<AlertDialogDescription>
							<strong>{name}</strong> bude trvale smazána. Její články zůstanou,
							ale bez kategorie. Tuto akci nelze vrátit zpět.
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
			</AlertDialogPortal>
		</AlertDialog>
	);
};
