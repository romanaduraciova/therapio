import { AddCategoryForm } from '@/components/admin/blog/add-category-form';
import { BlogPostsTable } from '@/components/admin/blog/blog-posts-table';
import { CategoryListItem } from '@/components/admin/blog/category-list-item';
import { Button } from '@/components/ui/button';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { getAllPosts, getCategories } from '@/server/blog/queries';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Blog' };

const BlogPosts = async () => <BlogPostsTable posts={await getAllPosts()} />;

const CategoryList = async () => {
	const categories = await getCategories();

	if (categories.length === 0) {
		return (
			<p className="text-muted-foreground py-6 text-center text-sm">
				Zatím žádné kategorie.
			</p>
		);
	}

	return (
		<ul className="divide-y group-data-has-overflow-y:pr-4">
			{categories.map(category => (
				<CategoryListItem
					key={category.id}
					id={category.id}
					name={category.name}
				/>
			))}
		</ul>
	);
};

const AdminBlogPage = () => (
	<div className="flex h-[calc(100dvh-8rem-1px)] min-h-96 flex-col gap-6">
		<div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
			<h1 className="font-heading text-4xl font-bold">Blog</h1>
			<div className="flex gap-2">
				<Dialog>
					<DialogTrigger
						render={
							<Button variant="outline" size="sm">
								Spravovat kategorie
							</Button>
						}
					/>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Spravovat kategorie</DialogTitle>
							<DialogDescription>
								Přejmenujte, smažte nebo přidejte kategorie článků.
							</DialogDescription>
						</DialogHeader>
						<ScrollArea className="group flex max-h-80 min-w-0 flex-col **:data-[slot=scroll-area-content]:min-w-0!">
							<Suspense
								fallback={
									<div className="flex flex-col gap-2">
										<Skeleton className="h-10 w-full" />
										<Skeleton className="h-10 w-full" />
										<Skeleton className="h-10 w-full" />
										<Skeleton className="h-10 w-full" />
									</div>
								}
							>
								<CategoryList />
							</Suspense>
						</ScrollArea>
						<AddCategoryForm />
						<DialogFooter>
							<DialogClose render={<Button size="sm" />}>Hotovo</DialogClose>
						</DialogFooter>
					</DialogContent>
				</Dialog>
				<Button
					size="sm"
					nativeButton={false}
					render={<Link href="/admin/blog/novy" />}
				>
					<Plus /> Nový článek
				</Button>
			</div>
		</div>
		<div className="min-h-0 flex-1">
			<Suspense fallback={<BlogPostsTable isLoading />}>
				<BlogPosts />
			</Suspense>
		</div>
	</div>
);

export default AdminBlogPage;
