'use client';

import { DatePicker } from '@/components/date-picker';
import { FormField } from '@/components/form-field';
import {
	AlertDialog,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { parseDateKey } from '@/lib/datetime';
import {
	type NewNoteFormInput,
	newNoteFormSchema
} from '@/modules/client/schema';
import { createClientNoteAction } from '@/server/clients/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type NewNoteDialogProps = {
	clientId: string;
	today: string;
};

export const NewNoteDialog = ({ clientId, today }: NewNoteDialogProps) => {
	const [open, setOpen] = useState(false);
	const form = useForm<NewNoteFormInput>({
		resolver: zodResolver(newNoteFormSchema),
		mode: 'onTouched',
		defaultValues: { noteDate: today, text: '' }
	});
	const { errors, isSubmitting } = form.formState;

	const onOpenChange = (nextOpen: boolean) => {
		if (isSubmitting) {
			return;
		}

		if (nextOpen) {
			form.reset({ noteDate: today, text: '' });
		}

		setOpen(nextOpen);
	};

	const onSubmit = async ({ noteDate, text }: NewNoteFormInput) => {
		const result = await createClientNoteAction({
			clientId,
			text,
			noteDate: parseDateKey(noteDate)
		});

		if (result.ok) {
			toast.success('Poznámka byla přidána');
			setOpen(false);
			return;
		}

		toast.error(
			result.error === 'CLIENT_NOT_FOUND'
				? 'Tento klient už neexistuje.'
				: 'Poznámku se nepodařilo přidat. Zkuste to prosím znovu.'
		);
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogTrigger
				render={
					<Button size="sm">
						<Plus /> Nová poznámka
					</Button>
				}
			/>
			<AlertDialogContent>
				<FormProvider {...form}>
					<form
						noValidate
						onSubmit={form.handleSubmit(onSubmit)}
						className="flex min-w-0 flex-col gap-6"
					>
						<AlertDialogHeader>
							<AlertDialogTitle>Nová poznámka</AlertDialogTitle>
						</AlertDialogHeader>
						<FormField name="noteDate" label="Datum">
							<Controller
								control={form.control}
								name="noteDate"
								render={({ field }) => (
									<DatePicker
										id="noteDate"
										value={field.value}
										onChange={field.onChange}
										aria-invalid={!!errors.noteDate}
									/>
								)}
							/>
						</FormField>
						<FormField name="text" label="Text">
							<ScrollArea className="group flex max-h-80 flex-col **:data-[slot=scroll-area-content]:min-w-0!">
								<Textarea
									id="text"
									placeholder="Napište poznámku…"
									className="min-h-40 group-data-has-overflow-y:pr-4"
									aria-invalid={!!errors.text}
									{...form.register('text')}
								/>
							</ScrollArea>
						</FormField>
						<AlertDialogFooter>
							<AlertDialogCancel size="sm" disabled={isSubmitting}>
								Zrušit
							</AlertDialogCancel>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Přidat poznámku
							</Button>
						</AlertDialogFooter>
					</form>
				</FormProvider>
			</AlertDialogContent>
		</AlertDialog>
	);
};
