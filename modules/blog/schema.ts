import { hasH1 } from '@/modules/blog/markdown';
import { slugify } from '@/modules/blog/slug';
import { z } from 'zod';

const sluggableText = (max: number) =>
	z
		.string()
		.trim()
		.min(1, 'Cannot be empty')
		.max(max, `Must be at most ${max} characters`)
		.refine(
			value => slugify(value).length > 0,
			'Must contain at least one letter or number'
		);

export const postIdSchema = z.object({ postId: z.uuid() });
export type PostIdInput = z.infer<typeof postIdSchema>;

const postFieldsSchema = z.object({
	title: sluggableText(200),
	content: z
		.string()
		.trim()
		.min(1, 'Content cannot be empty')
		.max(100_000, 'Content must be at most 100000 characters')
		.refine(value => !hasH1(value), 'Content cannot contain a level 1 heading'),
	categoryId: z.uuid().nullable(),
	published: z.boolean()
});

export const createPostSchema = postFieldsSchema;
export type CreatePostInput = z.infer<typeof createPostSchema>;

export const updatePostSchema = postIdSchema.extend(postFieldsSchema.shape);
export type UpdatePostInput = z.infer<typeof updatePostSchema>;

export const setPostPublishedSchema = postIdSchema.extend({
	published: z.boolean()
});
export type SetPostPublishedInput = z.infer<typeof setPostPublishedSchema>;

export const categoryIdSchema = z.object({ categoryId: z.uuid() });
export type CategoryIdInput = z.infer<typeof categoryIdSchema>;

export const createCategorySchema = z.object({ name: sluggableText(100) });
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const renameCategorySchema = categoryIdSchema.extend(
	createCategorySchema.shape
);
export type RenameCategoryInput = z.infer<typeof renameCategorySchema>;

export const blogActionErrors = [
	'UNAUTHORIZED',
	'FORBIDDEN',
	'INVALID_INPUT',
	'POST_NOT_FOUND',
	'CATEGORY_NOT_FOUND',
	'TITLE_TAKEN',
	'NAME_TAKEN',
	'SLUG_TAKEN'
] as const;
export type BlogActionErrorCode = (typeof blogActionErrors)[number];

export type BlogActionResult<T = Record<never, never>> =
	| ({ ok: true } & T)
	| { ok: false; error: BlogActionErrorCode };

export type SavePostResult = BlogActionResult<{ postId: string; slug: string }>;
export type CreateCategoryResult = BlogActionResult<{ categoryId: string }>;
