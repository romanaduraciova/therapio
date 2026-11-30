'use server';

import { db } from '@/db';
import { category, post } from '@/db/schema';
import {
	type BlogActionResult,
	type CategoryIdInput,
	type CreateCategoryInput,
	type CreateCategoryResult,
	type CreatePostInput,
	type PostIdInput,
	type RenameCategoryInput,
	type SavePostResult,
	type SetPostPublishedInput,
	type UpdatePostInput,
	categoryIdSchema,
	createCategorySchema,
	createPostSchema,
	postIdSchema,
	renameCategorySchema,
	setPostPublishedSchema,
	updatePostSchema
} from '@/modules/blog/schema';
import { slugify } from '@/modules/blog/slug';
import { blogTags } from '@/modules/blog/tags';
import { getCurrentUser } from '@/server/session';
import { eq, sql } from 'drizzle-orm';
import { updateTag } from 'next/cache';

const authorizeTherapist = async () => {
	const user = await getCurrentUser();

	if (!user) {
		return 'UNAUTHORIZED' as const;
	}

	return user.role === 'therapist' ? null : ('FORBIDDEN' as const);
};

const findUniqueViolation = (error: unknown): string | null => {
	if (!(error instanceof Error)) {
		return null;
	}

	const match = /UNIQUE constraint failed: (\S+)/.exec(error.message);

	return match ? match[1] : findUniqueViolation(error.cause);
};

const onUniqueViolation =
	<T>(resultsByColumn: Record<string, T>) =>
	(error: unknown): T => {
		const column = findUniqueViolation(error);
		const result = column ? resultsByColumn[column] : undefined;

		if (result) {
			return result;
		}

		throw error;
	};

const postConflicts: Record<string, SavePostResult> = {
	'post.title': { ok: false, error: 'TITLE_TAKEN' },
	'post.slug': { ok: false, error: 'SLUG_TAKEN' }
};

const categoryConflicts = {
	'category.name': { ok: false, error: 'NAME_TAKEN' },
	'category.slug': { ok: false, error: 'SLUG_TAKEN' }
} as const;

const categoryExists = async (categoryId: string) =>
	Boolean(
		await db.query.category.findFirst({
			where: eq(category.id, categoryId),
			columns: { id: true }
		})
	);

export const createPostAction = async (
	input: CreatePostInput
): Promise<SavePostResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = createPostSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { title, content, categoryId, published } = parsed.data;

	if (categoryId && !(await categoryExists(categoryId))) {
		return { ok: false, error: 'CATEGORY_NOT_FOUND' };
	}

	const slug = slugify(title);

	const result = await db
		.insert(post)
		.values({
			title,
			slug,
			content,
			categoryId,
			published,
			publishedAt: published ? new Date() : null
		})
		.returning({ id: post.id })
		.then(([created]): SavePostResult => ({
			ok: true,
			postId: created.id,
			slug
		}))
		.catch(onUniqueViolation(postConflicts));

	if (result.ok) {
		updateTag(blogTags.posts);
	}

	return result;
};

export const updatePostAction = async (
	input: UpdatePostInput
): Promise<SavePostResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = updatePostSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { postId, title, content, categoryId, published } = parsed.data;

	if (categoryId && !(await categoryExists(categoryId))) {
		return { ok: false, error: 'CATEGORY_NOT_FOUND' };
	}

	const draftSlug = slugify(title);

	const result = await db
		.update(post)
		.set({
			title,
			slug: sql`case when ${post.publishedAt} is null then ${draftSlug} else ${post.slug} end`,
			content,
			categoryId,
			published,
			...(published
				? { publishedAt: sql`coalesce(${post.publishedAt}, ${Date.now()})` }
				: {})
		})
		.where(eq(post.id, postId))
		.returning({ id: post.id, slug: post.slug })
		.then(([updated]): SavePostResult =>
			updated
				? { ok: true, postId: updated.id, slug: updated.slug }
				: { ok: false, error: 'POST_NOT_FOUND' }
		)
		.catch(onUniqueViolation(postConflicts));

	if (result.ok) {
		updateTag(blogTags.posts);
	}

	return result;
};

export const setPostPublishedAction = async (
	input: SetPostPublishedInput
): Promise<BlogActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = setPostPublishedSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { postId, published } = parsed.data;

	const [updated] = await db
		.update(post)
		.set({
			published,
			...(published
				? { publishedAt: sql`coalesce(${post.publishedAt}, ${Date.now()})` }
				: {})
		})
		.where(eq(post.id, postId))
		.returning({ id: post.id });

	if (!updated) {
		return { ok: false, error: 'POST_NOT_FOUND' };
	}

	updateTag(blogTags.posts);

	return { ok: true };
};

export const deletePostAction = async (
	input: PostIdInput
): Promise<BlogActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = postIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const [deleted] = await db
		.delete(post)
		.where(eq(post.id, parsed.data.postId))
		.returning({ id: post.id });

	if (!deleted) {
		return { ok: false, error: 'POST_NOT_FOUND' };
	}

	updateTag(blogTags.posts);

	return { ok: true };
};

export const createCategoryAction = async (
	input: CreateCategoryInput
): Promise<CreateCategoryResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = createCategorySchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { name } = parsed.data;

	const result = await db
		.insert(category)
		.values({ name, slug: slugify(name) })
		.returning({ id: category.id })
		.then(([created]): CreateCategoryResult => ({
			ok: true,
			categoryId: created.id
		}))
		.catch(onUniqueViolation<CreateCategoryResult>(categoryConflicts));

	if (result.ok) {
		updateTag(blogTags.categories);
	}

	return result;
};

export const renameCategoryAction = async (
	input: RenameCategoryInput
): Promise<BlogActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = renameCategorySchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { categoryId, name } = parsed.data;

	const result = await db
		.update(category)
		.set({ name, slug: slugify(name) })
		.where(eq(category.id, categoryId))
		.returning({ id: category.id })
		.then(([updated]): BlogActionResult =>
			updated ? { ok: true } : { ok: false, error: 'CATEGORY_NOT_FOUND' }
		)
		.catch(onUniqueViolation<BlogActionResult>(categoryConflicts));

	if (result.ok) {
		updateTag(blogTags.categories);
	}

	return result;
};

export const deleteCategoryAction = async (
	input: CategoryIdInput
): Promise<BlogActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = categoryIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { categoryId } = parsed.data;

	const deleted = await db.transaction(async tx => {
		await tx
			.update(post)
			.set({ categoryId: null })
			.where(eq(post.categoryId, categoryId));

		const [row] = await tx
			.delete(category)
			.where(eq(category.id, categoryId))
			.returning({ id: category.id });

		return Boolean(row);
	});

	if (!deleted) {
		return { ok: false, error: 'CATEGORY_NOT_FOUND' };
	}

	updateTag(blogTags.categories);

	return { ok: true };
};
