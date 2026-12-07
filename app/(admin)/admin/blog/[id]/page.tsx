import { PostForm } from '@/components/admin/blog/post-form';
import { Skeleton } from '@/components/ui/skeleton';
import { getCategories, getPostById } from '@/server/blog/queries';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Edit article' };

const EditPost = async ({
	params
}: Pick<PageProps<'/admin/blog/[id]'>, 'params'>) => {
	const { id } = await params;
	const [post, categories] = await Promise.all([
		getPostById(id),
		getCategories()
	]);

	if (!post) notFound();

	return <PostForm categories={categories} post={post} />;
};

const AdminEditBlogPage = ({ params }: PageProps<'/admin/blog/[id]'>) => (
	<Suspense
		fallback={
			<div className="flex flex-col gap-2 lg:h-[calc(100dvh-8rem-1px)] lg:min-h-96">
				<Skeleton className="h-10 w-20" />
				<div className="flex flex-col gap-6 lg:min-h-0 lg:flex-1">
					<Skeleton className="h-10 w-64" />
					<div className="grid grid-cols-1 gap-6 lg:min-h-0 lg:flex-1 lg:grid-cols-[20rem_minmax(0,1fr)]">
						<div className="flex flex-col gap-6">
							<Skeleton className="h-16 w-full" />
							<Skeleton className="h-16 w-full" />
							<Skeleton className="h-40 w-full" />
						</div>
						<Skeleton className="min-h-96 w-full lg:h-full" />
					</div>
				</div>
			</div>
		}
	>
		<EditPost params={params} />
	</Suspense>
);

export default AdminEditBlogPage;
