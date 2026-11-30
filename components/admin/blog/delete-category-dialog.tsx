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
				toast.success('Category deleted');
				setOpen(false);
				return;
			}

			if (result.error === 'CATEGORY_NOT_FOUND') {
				toast.error('This category no longer exists.');
				setOpen(false);
				return;
			}

			toast.error('Could not delete the category. Please try again.');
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
					<Button variant="destructive" size="icon-sm" aria-label="Delete">
						<Trash2 />
					</Button>
				}
			/>
			<AlertDialogPortal>
				<AlertDialogOverlay forceRender />
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete category?</AlertDialogTitle>
						<AlertDialogDescription>
							<strong>{name}</strong> will be deleted permanently. Its posts
							will stay, but without a category. This cannot be undone.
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
			</AlertDialogPortal>
		</AlertDialog>
	);
};
