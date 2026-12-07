'use client';

import { MarkdownToolbar } from '@/components/admin/blog/markdown-toolbar';
import { Markdown } from '@/components/blog/markdown';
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
import { ScrollArea } from '@/components/ui/scroll-area';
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
		{ value: null, label: 'No category' },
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
						message: 'An article with this title already exists'
					});
					return;
				case 'SLUG_TAKEN':
					form.setError('title', {
						message: 'This title is too similar to an existing article'
					});
					return;
				case 'CATEGORY_NOT_FOUND':
					form.setError('categoryId', {
						message: 'This category no longer exists'
					});
					return;
				case 'POST_NOT_FOUND':
					toast.error('This article no longer exists.');
					router.push('/admin/blog');
					return;
				default:
					toast.error('Could not save the article. Please try again.');
					return;
			}
		}

		toast.success('Article saved');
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
			<div className="flex flex-col gap-2 lg:h-[calc(100dvh-8rem-1px)] lg:min-h-96">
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
					className="flex flex-col gap-6 lg:min-h-0 lg:flex-1"
				>
					<div className="flex flex-row items-center justify-between gap-4">
						<h1 className="font-heading text-4xl font-bold">
							{post ? 'Edit article' : 'New article'}
						</h1>
						<div className="flex gap-2">
							<Button
								variant="outline"
								size="sm"
								nativeButton={false}
								render={<Link href="/admin/blog" onClick={onLeave} />}
							>
								Cancel
							</Button>
							<Button type="submit" size="sm" disabled={isSubmitting}>
								{isSubmitting && <Spinner />}
								Save
							</Button>
						</div>
					</div>
					<div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[20rem_minmax(0,1fr)]">
						<FieldGroup className="gap-6">
							<FormField name="title" label="Title">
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
							<Card size="sm">
								<CardContent>
									<FieldGroup className="gap-6">
										<FormField name="categoryId" label="Category">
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
															Public article
														</FieldLabel>
														<FieldDescription>
															Non-public articles are visible only to you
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
						</FieldGroup>
						<Field data-invalid={!!errors.content} className="min-h-0">
							<Tabs defaultValue="edit" className="min-h-0 flex-1 flex-col">
								<div className="flex items-center justify-between pb-0.5">
									<FieldLabel htmlFor="content">Content</FieldLabel>
									<TabsList className="-my-2.5">
										<TabsTrigger value="edit">Edit</TabsTrigger>
										<TabsTrigger value="preview">Preview</TabsTrigger>
									</TabsList>
								</div>
								<TabsContent
									value="edit"
									keepMounted
									className="flex min-h-0 flex-col"
								>
									<MarkdownToolbar textareaId="content" />
									<ScrollArea className="flex min-h-0 flex-1 flex-col **:data-[slot=scroll-area-content]:flex **:data-[slot=scroll-area-content]:min-h-full **:data-[slot=scroll-area-content]:min-w-0! **:data-[slot=scroll-area-content]:flex-col">
										<Textarea
											id="content"
											aria-invalid={!!errors.content}
											className="min-h-96 flex-1 pr-6 lg:min-h-0"
											{...form.register('content')}
										/>
									</ScrollArea>
								</TabsContent>
								<TabsContent value="preview" className="flex min-h-0 flex-col">
									<ScrollArea className="flex min-h-0 flex-1 flex-col **:data-[slot=scroll-area-content]:min-w-0!">
										{title.trim() || content.trim() ? (
											<div className="flex min-h-96 flex-col gap-4 py-3 pr-6">
												{title.trim() && (
													<h1 className="font-heading text-3xl font-bold wrap-break-word md:text-4xl">
														{title}
													</h1>
												)}
												{content.trim() && <Markdown content={content} />}
											</div>
										) : (
											<p className="text-muted-foreground min-h-96 py-3">
												Nothing to preview yet.
											</p>
										)}
									</ScrollArea>
								</TabsContent>
							</Tabs>
							<FieldError errors={[errors.content]} />
						</Field>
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
						<AlertDialogTitle>Discard changes?</AlertDialogTitle>
						<AlertDialogDescription>
							Your unsaved changes to this article will be lost. This cannot be
							undone.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm">Keep editing</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							onClick={onDiscard}
						>
							Discard
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</FormProvider>
	);
};
