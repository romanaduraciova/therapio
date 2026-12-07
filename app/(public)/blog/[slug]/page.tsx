import { Markdown } from '@/components/blog/markdown';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate } from '@/lib/datetime';
import { getPublishedPostBySlug } from '@/server/blog/queries';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const generateMetadata = async ({
	params
}: PageProps<'/blog/[slug]'>): Promise<Metadata> => {
	const { slug } = await params;
	const post = await getPublishedPostBySlug(slug);

	if (!post) notFound();

	return { title: post.title };
};

const BlogPost = async ({
	params
}: Pick<PageProps<'/blog/[slug]'>, 'params'>) => {
	const { slug } = await params;
	const post = await getPublishedPostBySlug(slug);

	if (!post) notFound();

	return (
		<article className="flex flex-col gap-4">
			<div className="flex gap-2">
				{post.category && (
					<Badge
						variant="default"
						render={<Link href={`/blog?category=${post.category.slug}`} />}
					>
						{post.category.name}
					</Badge>
				)}
				{post.publishedAt && (
					<Badge variant="secondary">{formatDate(post.publishedAt)}</Badge>
				)}
			</div>
			<h1 className="font-heading text-3xl font-bold md:text-4xl">
				{post.title}
			</h1>
			<Markdown content={post.content} />
		</article>
	);
};

const BlogPostPage = ({ params }: PageProps<'/blog/[slug]'>) => (
	<div className="flex flex-col gap-6 py-8">
		<Button
			variant="link"
			className="self-start px-0"
			nativeButton={false}
			render={<Link href="/blog" />}
		>
			<ArrowLeft data-icon="inline-start" />
			All articles
		</Button>
		<Suspense
			fallback={
				<div className="flex flex-col gap-4">
					<Skeleton className="h-4 w-40" />
					<Skeleton className="h-10 w-3/4" />
					<Skeleton className="h-24 w-full" />
				</div>
			}
		>
			<BlogPost params={params} />
		</Suspense>
	</div>
);

export default BlogPostPage;
