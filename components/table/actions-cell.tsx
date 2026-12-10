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
import { Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useState, useTransition } from 'react';
import { toast } from 'sonner';

type ActionsCellProps = {
	editHref: string;
	onDelete: () => Promise<{ ok: boolean }>;
	deleteTitle: string;
	deleteDescription: ReactNode;
	deleteSuccessMessage: string;
	deleteFailMessage: string;
};

export const ActionsCell = ({
	editHref,
	onDelete,
	deleteTitle,
	deleteDescription,
	deleteSuccessMessage,
	deleteFailMessage
}: ActionsCellProps) => {
	const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
	const [isDeleting, startDeleting] = useTransition();

	const handleDelete = () =>
		startDeleting(async () => {
			const result = await onDelete();

			if (!result.ok) {
				toast.error(deleteFailMessage);
				return;
			}

			toast.success(deleteSuccessMessage);
			setDeleteDialogOpen(false);
		});

	return (
		<div className="flex flex-row items-center justify-end gap-2">
			<Button
				variant="outline"
				size="sm"
				nativeButton={false}
				render={<Link href={editHref} />}
			>
				<Pencil />
				Upravit
			</Button>
			<AlertDialog
				open={deleteDialogOpen}
				onOpenChange={open => {
					if (!isDeleting) {
						setDeleteDialogOpen(open);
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
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>{deleteTitle}</AlertDialogTitle>
						<AlertDialogDescription>{deleteDescription}</AlertDialogDescription>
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
		</div>
	);
};
