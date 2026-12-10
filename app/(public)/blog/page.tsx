import { BlogPagination } from '@/components/blog/blog-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
	Card,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/datetime';
import { parsePage, POSTS_PER_PAGE } from '@/modules/blog/pagination';
import {
	countPublishedPosts,
	getCategories,
	getPublishedPosts
} from '@/server/blog/queries';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Blog' };

const BlogPosts = async ({
	searchParams
}: Pick<PageProps<'/blog'>, 'searchParams'>) => {
	const { kategorie, strana } = await searchParams;
	const categorySlug = typeof kategorie === 'string' ? kategorie : undefined;
	const currentPage = parsePage(strana);

	const [categories, posts, postCount] = await Promise.all([
		getCategories(),
		getPublishedPosts({
			categorySlug,
			limit: POSTS_PER_PAGE,
			offset: (currentPage - 1) * POSTS_PER_PAGE
		}),
		countPublishedPosts(categorySlug)
	]);

	const totalPages = Math.ceil(postCount / POSTS_PER_PAGE);
	if (currentPage > totalPages && currentPage > 1) notFound();

	return (
		<>
			<nav aria-label="Kategorie" className="flex flex-wrap gap-2">
				<Button
					size="sm"
					variant={categorySlug ? 'outline' : 'default'}
					nativeButton={false}
					render={<Link href="/blog" />}
				>
					Vše
				</Button>
				{categories.map(item => (
					<Button
						key={item.slug}
						size="sm"
						variant={item.slug === categorySlug ? 'default' : 'outline'}
						nativeButton={false}
						render={<Link href={`/blog?kategorie=${item.slug}`} />}
					>
						{item.name}
					</Button>
				))}
			</nav>

			{posts.length === 0 ? (
				<p className="text-muted-foreground border border-dashed px-4 py-12 text-center">
					Nenašli jsme žádné články.
				</p>
			) : (
				<div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
					{posts.map(post => (
						<Link key={post.slug} href={`/blog/${post.slug}`}>
							<Card className="hover:bg-muted/50 h-full transition-colors">
								<CardHeader>
									<div className="flex gap-2">
										{post.category && (
											<Badge variant="default">{post.category.name}</Badge>
										)}
										{post.publishedAt && (
											<Badge variant="secondary">
												{formatDate(post.publishedAt)}
											</Badge>
										)}
									</div>
									<CardTitle className="text-xl font-bold tracking-normal normal-case">
										{post.title}
									</CardTitle>
									<CardDescription className="line-clamp-3">
										{post.content}
									</CardDescription>
								</CardHeader>
							</Card>
						</Link>
					))}
				</div>
			)}

			<BlogPagination
				currentPage={currentPage}
				totalPages={totalPages}
				categorySlug={categorySlug}
			/>
		</>
	);
};

const BlogPage = ({ searchParams }: PageProps<'/blog'>) => (
	<div className="flex flex-1 flex-col gap-6 py-8">
		<h1 className="font-heading text-4xl font-bold">Blog</h1>
		<Suspense
			fallback={
				<>
					<Skeleton className="h-9 w-full max-w-md" />
					<div className="grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
						<Skeleton className="h-48" />
						<Skeleton className="h-48" />
						<Skeleton className="h-48" />
					</div>
				</>
			}
		>
			<BlogPosts searchParams={searchParams} />
		</Suspense>
	</div>
);

export default BlogPage;
