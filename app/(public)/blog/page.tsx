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
import { getCategories, getPublishedPosts } from '@/server/blog/queries';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Blog' };

const BlogPosts = async ({
	searchParams
}: Pick<PageProps<'/blog'>, 'searchParams'>) => {
	const { category } = await searchParams;
	const categorySlug = typeof category === 'string' ? category : undefined;

	const [categories, posts] = await Promise.all([
		getCategories(),
		getPublishedPosts({ categorySlug })
	]);

	return (
		<>
			<nav aria-label="Categories" className="flex flex-wrap gap-2">
				<Button
					size="sm"
					variant={categorySlug ? 'outline' : 'default'}
					nativeButton={false}
					render={<Link href="/blog" />}
				>
					All
				</Button>
				{categories.map(item => (
					<Button
						key={item.slug}
						size="sm"
						variant={item.slug === categorySlug ? 'default' : 'outline'}
						nativeButton={false}
						render={<Link href={`/blog?category=${item.slug}`} />}
					>
						{item.name}
					</Button>
				))}
			</nav>

			{posts.length === 0 ? (
				<p className="text-muted-foreground border border-dashed px-4 py-12 text-center">
					No articles found.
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
		</>
	);
};

const BlogPage = ({ searchParams }: PageProps<'/blog'>) => (
	<div className="flex flex-col gap-6 py-8">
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
