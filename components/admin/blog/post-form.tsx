'use client';

import { FormField } from '@/components/form-field';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldSeparator
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { type CreatePostInput, createPostSchema } from '@/modules/blog/schema';
import { slugify } from '@/modules/blog/slug';
import { createPostAction, updatePostAction } from '@/server/blog/actions';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type MouseEvent, useRef, useState } from 'react';
import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

type PostFormProps = {
	categories: { id: string; name: string }[];
	post?: {
		id: string;
		title: string;
		slug: string;
		content: string;
		categoryId: string | null;
		published: boolean | null;
		publishedAt: Date | null;
	};
};

export const PostForm = ({ categories, post }: PostFormProps) => {
	const router = useRouter();
	const [discardOpen, setDiscardOpen] = useState(false);
	const isDiscardingRef = useRef(false);
	const form = useForm<CreatePostInput>({
		resolver: zodResolver(createPostSchema),
		mode: 'onTouched',
		defaultValues: {
			title: post?.title ?? '',
			content: post?.content ?? '',
			categoryId: post?.categoryId ?? null,
			published: post?.published ?? false
		}
	});
	const { errors, isSubmitting, isDirty } = form.formState;
	const title = useWatch({ control: form.control, name: 'title' });
	const isSlugLocked = !!post?.publishedAt;
	const slug = isSlugLocked ? post.slug : slugify(title);
	const content = useWatch({ control: form.control, name: 'content' });

	const categoryItems = [
		{ value: null, label: 'Bez kategorie' },
		...categories.map(category => ({
			value: category.id,
			label: category.name
		}))
	];

	const onSubmit = async (values: CreatePostInput) => {
		const result = post
			? await updatePostAction({ postId: post.id, ...values })
			: await createPostAction(values);

		if (!result.ok) {
			switch (result.error) {
				case 'TITLE_TAKEN':
					form.setError('title', {
						message: 'Článek s tímto názvem už existuje'
					});
					return;
				case 'SLUG_TAKEN':
					form.setError('title', {
						message: 'Tento název je příliš podobný existujícímu článku'
					});
					return;
				case 'CATEGORY_NOT_FOUND':
					form.setError('categoryId', {
						message: 'Tato kategorie už neexistuje'
					});
					return;
				case 'POST_NOT_FOUND':
					toast.error('Tento článek už neexistuje.');
					router.push('/admin/blog');
					return;
				default:
					toast.error('Článek se nepodařilo uložit. Zkuste to prosím znovu.');
					return;
			}
		}

		toast.success('Článek byl uložen');
		form.reset(post ? values : undefined);
		router.push('/admin/blog');
	};

	const onLeave = (event: MouseEvent) => {
		if (isDirty) {
			event.preventDefault();
			setDiscardOpen(true);
			return;
		}

		form.reset();
	};

	const onDiscard = () => {
		isDiscardingRef.current = true;
		setDiscardOpen(false);
	};

	const onDiscardOpenChangeComplete = (open: boolean) => {
		if (open || !isDiscardingRef.current) {
			return;
		}

		isDiscardingRef.current = false;
		form.reset();
		router.push('/admin/blog');
	};

	return (
		<FormProvider {...form}>
			<div className="flex flex-col gap-2">
				<Button
					variant="link"
					className="self-start px-0"
					nativeButton={false}
					render={<Link href="/admin/blog" onClick={onLeave} />}
				>
					<ArrowLeft data-icon="inline-start" />
					Blog
				</Button>
				<form
					noValidate
					onSubmit={form.handleSubmit(onSubmit)}
					className="flex flex-col gap-6"
				>
					<div className="flex flex-row items-center justify-between gap-4">
						<h1 className="font-heading text-4xl font-bold">
							{post ? 'Upravit článek' : 'Nový článek'}
						</h1>
						<div className="flex gap-2">
							<Button
								variant="outline"
								size="sm"
								nativeButton={false}
								render={<Link href="/admin/blog" onClick={onLeave} />}
							>
								Zrušit
							</Button>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Uložit
							</Button>
						</div>
					</div>
					<div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
						<FieldGroup className="gap-6">
							<FormField name="title" label="Název">
								<Input
									id="title"
									autoComplete="off"
									aria-invalid={!!errors.title}
									{...form.register('title')}
								/>
							</FormField>
							<Field>
								<FieldLabel>URL</FieldLabel>
								<p className="border-b-input flex h-10 min-w-0 items-center border-b text-base md:text-sm">
									<span className="text-muted-foreground">/blog/</span>
									<span className="truncate">{slug}</span>
								</p>
							</Field>
							<Field data-invalid={!!errors.content}>
								<Tabs defaultValue="edit" className="flex-col">
									<div className="flex items-center justify-between">
										<FieldLabel htmlFor="content">Obsah</FieldLabel>
										<TabsList>
											<TabsTrigger value="edit">Upravit</TabsTrigger>
											<TabsTrigger value="preview">Náhled</TabsTrigger>
										</TabsList>
									</div>
									<TabsContent value="edit" keepMounted>
										<Textarea
											id="content"
											aria-invalid={!!errors.content}
											className="min-h-96"
											{...form.register('content')}
										/>
									</TabsContent>
									<TabsContent value="preview">
										{content.trim() ? (
											<p className="min-h-96 py-3 leading-relaxed whitespace-pre-line">
												{content}
											</p>
										) : (
											<p className="text-muted-foreground min-h-96 py-3">
												Zatím není co zobrazit.
											</p>
										)}
									</TabsContent>
								</Tabs>
								<FieldError errors={[errors.content]} />
							</Field>
						</FieldGroup>
						<Card size="sm">
							<CardContent>
								<FieldGroup className="gap-6">
									<FormField name="categoryId" label="Kategorie">
										<Controller
											control={form.control}
											name="categoryId"
											render={({ field }) => (
												<Select
													items={categoryItems}
													value={field.value}
													onValueChange={field.onChange}
												>
													<SelectTrigger
														id="categoryId"
														className="w-full"
														aria-invalid={!!errors.categoryId}
														onBlur={field.onBlur}
													>
														<SelectValue />
													</SelectTrigger>
													<SelectContent>
														{categoryItems.map(item => (
															<SelectItem
																key={item.value ?? 'none'}
																value={item.value}
															>
																{item.label}
															</SelectItem>
														))}
													</SelectContent>
												</Select>
											)}
										/>
									</FormField>
									<FieldSeparator />
									<Controller
										control={form.control}
										name="published"
										render={({ field }) => (
											<Field orientation="horizontal">
												<FieldContent>
													<FieldLabel htmlFor="published">
														Veřejný článek
													</FieldLabel>
													<FieldDescription>
														Neveřejné články vidíte jen vy
													</FieldDescription>
												</FieldContent>
												<Switch
													id="published"
													checked={field.value}
													onCheckedChange={field.onChange}
												/>
											</Field>
										)}
									/>
								</FieldGroup>
							</CardContent>
						</Card>
					</div>
				</form>
			</div>
			<AlertDialog
				open={discardOpen}
				onOpenChange={setDiscardOpen}
				onOpenChangeComplete={onDiscardOpenChangeComplete}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Zahodit změny?</AlertDialogTitle>
						<AlertDialogDescription>
							Neuložené změny tohoto článku budou ztraceny. Tuto akci nelze
							vrátit zpět.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm">
							Pokračovat v úpravách
						</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							onClick={onDiscard}
						>
							Zahodit
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</FormProvider>
	);
};
