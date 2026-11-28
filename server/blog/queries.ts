import 'server-only';
import { db } from '@/db';
import { category } from '@/db/schema';
import { blogTags } from '@/modules/blog/tags';
import { cacheLife, cacheTag } from 'next/cache';

export const getPublishedPosts = async ({
	categorySlug,
	limit
}: { categorySlug?: string; limit?: number } = {}) => {
	'use cache';
	cacheTag(blogTags.posts, blogTags.categories);
	cacheLife('max');

	return await db.query.post.findMany({
		where: (post, { and, eq, inArray }) =>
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
			),
		columns: { slug: true, title: true, content: true, publishedAt: true },
		with: { category: { columns: { name: true, slug: true } } },
		orderBy: (post, { desc }) => [desc(post.publishedAt)],
		limit
	});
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

export const getCategories = async () => {
	'use cache';
	cacheTag(blogTags.categories);
	cacheLife('max');

	return await db.query.category.findMany({
		columns: { name: true, slug: true },
		orderBy: (category, { asc }) => [asc(category.name)]
	});
};
