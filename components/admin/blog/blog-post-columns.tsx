import { PublishSwitch } from '@/components/admin/blog/publish-switch';
import { ActionsCell } from '@/components/table/actions-cell';
import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import { deletePostAction } from '@/server/blog/actions';
import type { AdminPosts } from '@/server/blog/queries';
import type { ColumnDef } from '@tanstack/react-table';

export const blogPostColumns: ColumnDef<
	DataTableFeatures,
	AdminPosts[number]
>[] = [
	{
		accessorKey: 'title',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Název" />
		),
		meta: {
			displayName: 'Název'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<span>{row.original.title}</span>
				<Badge
					className={cn(
						'translate-y-[0.5px]',
						row.original.published && 'invisible'
					)}
				>
					Draft
				</Badge>
			</div>
		)
	},
	{
		id: 'category',
		accessorFn: post => post.category?.name ?? '',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Kategorie" />
		),
		meta: {
			displayName: 'Kategorie'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => {
			const name = row.original.category?.name;
			return name ? (
				<span>{name}</span>
			) : (
				<span className="text-muted-foreground">Bez kategorie</span>
			);
		}
	},
	{
		accessorKey: 'published',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Veřejný" />
		),
		meta: {
			displayName: 'Veřejný'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<PublishSwitch
				postId={row.original.id}
				published={row.original.published ?? false}
			/>
		)
	},
	{
		accessorKey: 'publishedAt',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Datum" />
		),
		meta: {
			displayName: 'Datum'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => {
			const publishedAt = row.original.publishedAt;
			return publishedAt ? (
				<span className="inline-block min-w-28 tabular-nums">
					{formatDate(publishedAt)}
				</span>
			) : (
				<span className="text-muted-foreground inline-block min-w-28">
					Nepublikováno
				</span>
			);
		}
	},
	{
		id: 'actions',
		header: ({ column }) => (
			<DataTableColumnHeader
				column={column}
				title="Akce"
				className="text-right"
			/>
		),
		enableHiding: false,
		cell: ({ row }) => (
			<ActionsCell
				editHref={`/admin/blog/${row.original.id}`}
				onDelete={() => deletePostAction({ postId: row.original.id })}
				deleteTitle="Smazat článek?"
				deleteDescription={
					<>
						<strong>{row.original.title}</strong> bude trvale smazán. Tuto akci
						nelze vrátit zpět.
					</>
				}
				deleteSuccessMessage="Článek byl smazán"
				deleteFailMessage="Článek se nepodařilo smazat. Zkuste to prosím znovu."
			/>
		)
	}
];
