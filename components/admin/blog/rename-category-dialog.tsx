'use client';

import { FormField } from '@/components/form-field';
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogOverlay,
	AlertDialogPortal,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
	type CreateCategoryInput,
	createCategorySchema
} from '@/modules/blog/schema';
import { renameCategoryAction } from '@/server/blog/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type RenameCategoryDialogProps = {
	categoryId: string;
	name: string;
};

export const RenameCategoryDialog = ({
	categoryId,
	name
}: RenameCategoryDialogProps) => {
	const [open, setOpen] = useState(false);
	const form = useForm<CreateCategoryInput>({
		resolver: zodResolver(createCategorySchema),
		mode: 'onTouched',
		defaultValues: { name }
	});
	const { errors, isSubmitting } = form.formState;

	const onOpenChange = (nextOpen: boolean) => {
		if (isSubmitting) {
			return;
		}

		if (nextOpen) {
			form.reset({ name });
		}

		setOpen(nextOpen);
	};

	const onSubmit = async (values: CreateCategoryInput) => {
		const result = await renameCategoryAction({ categoryId, ...values });

		if (result.ok) {
			toast.success('Category renamed');
			setOpen(false);
			return;
		}

		switch (result.error) {
			case 'NAME_TAKEN':
				form.setError('name', {
					message: 'A category with this name already exists'
				});
				return;
			case 'SLUG_TAKEN':
				form.setError('name', {
					message: 'This name is too similar to an existing category'
				});
				return;
			case 'CATEGORY_NOT_FOUND':
				toast.error('This category no longer exists.');
				setOpen(false);
				return;
			default:
				toast.error('Could not rename the category. Please try again.');
		}
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogTrigger
				render={
					<Button variant="outline" size="sm">
						Rename
					</Button>
				}
			/>
			<AlertDialogPortal>
				<AlertDialogOverlay forceRender />
				<AlertDialogContent>
					<FormProvider {...form}>
						<form
							noValidate
							onSubmit={form.handleSubmit(onSubmit)}
							className="contents"
						>
							<AlertDialogHeader>
								<AlertDialogTitle>Rename category</AlertDialogTitle>
							</AlertDialogHeader>
							<FormField name="name" label="Name">
								<Input
									id="name"
									autoComplete="off"
									aria-invalid={!!errors.name}
									{...form.register('name')}
								/>
							</FormField>
							<AlertDialogFooter>
								<AlertDialogCancel size="sm" disabled={isSubmitting}>
									Cancel
								</AlertDialogCancel>
								<Button type="submit" size="sm" disabled={isSubmitting}>
									{isSubmitting && <Spinner />}
									Save
								</Button>
							</AlertDialogFooter>
						</form>
					</FormProvider>
				</AlertDialogContent>
			</AlertDialogPortal>
		</AlertDialog>
	);
};
