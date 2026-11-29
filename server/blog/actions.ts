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

const isUniqueViolation = (error: unknown): boolean => {
	if (!(error instanceof Error)) {
		return false;
	}

	const extendedCode =
		'extendedCode' in error ? String(error.extendedCode) : '';

	return (
		extendedCode === 'SQLITE_CONSTRAINT_UNIQUE' ||
		error.message.includes('UNIQUE constraint failed') ||
		isUniqueViolation(error.cause)
	);
};

const onUniqueViolation =
	<T>(result: T) =>
	(error: unknown): T => {
		if (isUniqueViolation(error)) {
			return result;
		}

		throw error;
	};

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

	const { title, content, categoryId } = parsed.data;

	if (categoryId && !(await categoryExists(categoryId))) {
		return { ok: false, error: 'CATEGORY_NOT_FOUND' };
	}

	const slug = slugify(title);

	const result = await db
		.insert(post)
		.values({ title, slug, content, categoryId, published: false })
		.returning({ id: post.id })
		.then(([created]): SavePostResult => ({
			ok: true,
			postId: created.id,
			slug
		}))
		.catch(
			onUniqueViolation<SavePostResult>({ ok: false, error: 'TITLE_TAKEN' })
		);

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

	const { postId, title, content, categoryId } = parsed.data;

	if (categoryId && !(await categoryExists(categoryId))) {
		return { ok: false, error: 'CATEGORY_NOT_FOUND' };
	}

	const slug = slugify(title);

	const result = await db
		.update(post)
		.set({ title, slug, content, categoryId })
		.where(eq(post.id, postId))
		.returning({ id: post.id })
		.then(([updated]): SavePostResult =>
			updated
				? { ok: true, postId: updated.id, slug }
				: { ok: false, error: 'POST_NOT_FOUND' }
		)
		.catch(
			onUniqueViolation<SavePostResult>({ ok: false, error: 'TITLE_TAKEN' })
		);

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
		.catch(
			onUniqueViolation<CreateCategoryResult>({
				ok: false,
				error: 'NAME_TAKEN'
			})
		);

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
		.catch(
			onUniqueViolation<BlogActionResult>({ ok: false, error: 'NAME_TAKEN' })
		);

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
