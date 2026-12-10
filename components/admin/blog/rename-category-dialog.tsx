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
			toast.success('Kategorie byla přejmenována');
			setOpen(false);
			return;
		}

		switch (result.error) {
			case 'NAME_TAKEN':
				form.setError('name', {
					message: 'Kategorie s tímto názvem už existuje'
				});
				return;
			case 'SLUG_TAKEN':
				form.setError('name', {
					message: 'Tento název je příliš podobný existující kategorii'
				});
				return;
			case 'CATEGORY_NOT_FOUND':
				toast.error('Tato kategorie už neexistuje.');
				setOpen(false);
				return;
			default:
				toast.error(
					'Kategorii se nepodařilo přejmenovat. Zkuste to prosím znovu.'
				);
		}
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogTrigger
				render={
					<Button variant="outline" size="sm">
						Přejmenovat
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
								<AlertDialogTitle>Přejmenovat kategorii</AlertDialogTitle>
							</AlertDialogHeader>
							<FormField name="name" label="Název">
								<Input
									id="name"
									autoComplete="off"
									aria-invalid={!!errors.name}
									{...form.register('name')}
								/>
							</FormField>
							<AlertDialogFooter>
								<AlertDialogCancel size="sm" disabled={isSubmitting}>
									Zrušit
								</AlertDialogCancel>
								<Button type="submit" size="sm" disabled={isSubmitting}>
									{isSubmitting && <Spinner />}
									Uložit
								</Button>
							</AlertDialogFooter>
						</form>
					</FormProvider>
				</AlertDialogContent>
			</AlertDialogPortal>
		</AlertDialog>
	);
};
