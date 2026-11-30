'use client';

import { getBlogPostColumns } from '@/components/admin/blog/blog-post-columns';
import { DataTable } from '@/components/table/data-table';
import type { AdminPosts } from '@/server/blog/queries';

type BlogPostsTableProps = {
	posts?: AdminPosts;
	isLoading?: boolean;
};

export const BlogPostsTable = ({
	posts = [],
	isLoading = false
}: BlogPostsTableProps) => (
	<DataTable
		columns={getBlogPostColumns()}
		data={posts}
		isLoading={isLoading}
		empty="No posts yet"
		searchLabel="Search posts"
	/>
);
