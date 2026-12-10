'use client';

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
import { type NoteTextInput, noteTextSchema } from '@/modules/client/schema';
import { updateClientNoteAction } from '@/server/clients/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil } from 'lucide-react';
import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';

type EditNoteDialogProps = {
	noteId: string;
	text: string;
};

export const EditNoteDialog = ({ noteId, text }: EditNoteDialogProps) => {
	const [open, setOpen] = useState(false);
	const form = useForm<NoteTextInput>({
		resolver: zodResolver(noteTextSchema),
		mode: 'onTouched',
		defaultValues: { text }
	});
	const { errors, isSubmitting } = form.formState;

	const onOpenChange = (nextOpen: boolean) => {
		if (isSubmitting) {
			return;
		}

		if (nextOpen) {
			form.reset({ text });
		}

		setOpen(nextOpen);
	};

	const onSubmit = async (values: NoteTextInput) => {
		const result = await updateClientNoteAction({ noteId, ...values });

		if (result.ok) {
			toast.success('Poznámka byla uložena');
			setOpen(false);
			return;
		}

		if (result.error === 'NOTE_NOT_FOUND') {
			toast.error('Tato poznámka už neexistuje.');
			setOpen(false);
			return;
		}

		toast.error('Poznámku se nepodařilo uložit. Zkuste to prosím znovu.');
	};

	return (
		<AlertDialog open={open} onOpenChange={onOpenChange}>
			<AlertDialogTrigger
				render={
					<Button variant="outline" size="sm">
						<Pencil data-icon="inline-start" />
						Upravit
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
							<AlertDialogTitle>Upravit poznámku</AlertDialogTitle>
						</AlertDialogHeader>
						<FormField name="text" id={`note-${noteId}`} label="Text">
							<ScrollArea className="group flex max-h-80 flex-col **:data-[slot=scroll-area-content]:min-w-0!">
								<Textarea
									id={`note-${noteId}`}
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
								Uložit
							</Button>
						</AlertDialogFooter>
					</form>
				</FormProvider>
			</AlertDialogContent>
		</AlertDialog>
	);
};
