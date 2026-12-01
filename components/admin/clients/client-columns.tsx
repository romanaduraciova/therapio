import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import type { AdminClients } from '@/server/clients/queries';
import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

export const clientColumns: ColumnDef<
	DataTableFeatures,
	AdminClients[number]
>[] = [
	{
		accessorKey: 'name',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Name" />
		),
		meta: {
			displayName: 'Name'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<Link
					href={`/admin/clients/${row.original.id}`}
					className="hover:underline"
				>
					{row.original.name}
				</Link>
				<Badge
					className={cn(
						'translate-y-[0.5px]',
						row.original.hasAccount && 'invisible'
					)}
				>
					No account
				</Badge>
			</div>
		)
	},
	{
		accessorKey: 'email',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Email" />
		),
		meta: {
			displayName: 'Email'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => row.original.email
	},
	{
		accessorKey: 'phone',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Phone" />
		),
		meta: {
			displayName: 'Phone'
		},
		enableGlobalFilter: false,
		enableSorting: false,
		cell: ({ row }) => {
			const phone = row.original.phone;
			return phone ? (
				<span>{phone}</span>
			) : (
				<span className="text-muted-foreground">Without phone</span>
			);
		}
	},
	{
		accessorKey: 'bookingCount',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Sessions" />
		),
		meta: {
			displayName: 'Sessions'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => row.original.bookingCount
	},
	{
		accessorKey: 'lastBooking',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Last session" />
		),
		meta: {
			displayName: 'Last session'
		},
		enableGlobalFilter: false,
		enableSorting: true,
		cell: ({ row }) => {
			const lastBooking = row.original.lastBooking;
			return lastBooking ? (
				formatDate(lastBooking)
			) : (
				<span className="text-muted-foreground">No sessions</span>
			);
		}
	}
];
