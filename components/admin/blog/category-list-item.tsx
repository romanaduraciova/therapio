import { DeleteCategoryDialog } from '@/components/admin/blog/delete-category-dialog';
import { RenameCategoryDialog } from '@/components/admin/blog/rename-category-dialog';

type CategoryListItemProps = {
	id: string;
	name: string;
};

export const CategoryListItem = ({ id, name }: CategoryListItemProps) => (
	<li className="flex items-center justify-between gap-2 py-2">
		<span className="min-w-0 truncate text-sm font-medium">{name}</span>
		<div className="flex shrink-0 gap-2">
			<RenameCategoryDialog categoryId={id} name={name} />
			<DeleteCategoryDialog categoryId={id} name={name} />
		</div>
	</li>
);
