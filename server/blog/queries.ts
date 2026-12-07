import 'server-only';
import { db } from '@/db';
import { category, post } from '@/db/schema';
import { blogTags } from '@/modules/blog/tags';
import { requireRole } from '@/server/session';
import { and, eq, inArray } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';

const publishedPostsWhere = (categorySlug?: string) =>
	and(
		eq(post.published, true),
		categorySlug
			? inArray(
					post.categoryId,
					db
						.select({ id: category.id })
						.from(category)
						.where(eq(category.slug, categorySlug))
				)
			: undefined
	);

export const getPublishedPosts = async ({
	categorySlug,
	limit,
	offset
}: { categorySlug?: string; limit?: number; offset?: number } = {}) => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.query.post.findMany({
		where: publishedPostsWhere(categorySlug),
		columns: { slug: true, title: true, content: true, publishedAt: true },
		with: { category: { columns: { name: true, slug: true } } },
		orderBy: (post, { asc, desc }) => [desc(post.publishedAt), asc(post.slug)],
		limit,
		offset
	});
};

export const countPublishedPosts = async (categorySlug?: string) => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.$count(post, publishedPostsWhere(categorySlug));
};

export const getPublishedPostBySlug = async (slug: string) => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.query.post.findFirst({
		where: (post, { and, eq }) =>
			and(eq(post.slug, slug), eq(post.published, true)),
		columns: { title: true, content: true, publishedAt: true },
		with: { category: { columns: { name: true, slug: true } } }
	});
};

const findAllPosts = async () => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.query.post.findMany({
		columns: {
			id: true,
			title: true,
			slug: true,
			published: true,
			publishedAt: true
		},
		with: { category: { columns: { name: true, slug: true } } },
		orderBy: (post, { asc, desc }) => [
			asc(post.published),
			desc(post.publishedAt),
			asc(post.title)
		]
	});
};

export const getAllPosts = async () => {
	await requireRole('therapist');
	return await findAllPosts();
};

export type AdminPosts = Awaited<ReturnType<typeof getAllPosts>>;

const findPostById = async (id: string) => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.query.post.findFirst({
		where: (post, { eq }) => eq(post.id, id),
		columns: {
			id: true,
			title: true,
			slug: true,
			content: true,
			categoryId: true,
			published: true,
			publishedAt: true
		},
		with: { category: { columns: { name: true, slug: true } } }
	});
};

export const getPostById = async (id: string) => {
	await requireRole('therapist');
	return await findPostById(id);
};

export const getCategories = async () => {
	'use cache';
	cacheTag(blogTags.categories);
	cacheLife('max');

	return await db.query.category.findMany({
		columns: { id: true, name: true, slug: true },
		orderBy: (category, { asc }) => [asc(category.name)]
	});
};
