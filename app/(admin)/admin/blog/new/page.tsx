import { PostForm } from '@/components/admin/blog/post-form';
import { Skeleton } from '@/components/ui/skeleton';
import { getCategories } from '@/server/blog/queries';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'New article' };

const NewPost = async () => <PostForm categories={await getCategories()} />;

const AdminNewBlogPage = () => (
	<Suspense
		fallback={
			<div className="flex flex-col gap-2">
				<Skeleton className="h-10 w-20" />
				<div className="flex flex-col gap-6">
					<Skeleton className="h-10 w-64" />
					<div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
						<div className="flex flex-col gap-6">
							<Skeleton className="h-16 w-full" />
							<Skeleton className="h-16 w-full" />
							<Skeleton className="h-96 w-full" />
						</div>
						<Skeleton className="h-40 w-full" />
					</div>
				</div>
			</div>
		}
	>
		<NewPost />
	</Suspense>
);

export default AdminNewBlogPage;
