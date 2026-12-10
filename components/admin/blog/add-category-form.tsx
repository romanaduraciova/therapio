'use client';

import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
	type CreateCategoryInput,
	createCategorySchema
} from '@/modules/blog/schema';
import { createCategoryAction } from '@/server/blog/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

export const AddCategoryForm = () => {
	const form = useForm<CreateCategoryInput>({
		resolver: zodResolver(createCategorySchema),
		defaultValues: { name: '' }
	});
	const { errors, isSubmitting } = form.formState;

	const onSubmit = async (values: CreateCategoryInput) => {
		const result = await createCategoryAction(values);

		if (result.ok) {
			toast.success('Kategorie byla přidána');
			form.reset(undefined, { keepFieldsRef: true });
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
			default:
				toast.error('Kategorii se nepodařilo přidat. Zkuste to prosím znovu.');
		}
	};

	return (
		<FormProvider {...form}>
			<form noValidate onSubmit={form.handleSubmit(onSubmit)}>
				<FormField name="name" id="new-category-name" label="Nová kategorie">
					<div className="flex gap-2">
						<Input
							id="new-category-name"
							placeholder="Název kategorie"
							autoComplete="off"
							aria-invalid={!!errors.name}
							{...form.register('name')}
						/>
						<Button
							type="submit"
							size="sm"
							disabled={isSubmitting}
							className="shrink-0"
						>
							{isSubmitting ? <Spinner /> : <Plus />}
							Přidat
						</Button>
					</div>
				</FormField>
			</form>
		</FormProvider>
	);
};
