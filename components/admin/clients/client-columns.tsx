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
			<DataTableColumnHeader column={column} title="Jméno" />
		),
		meta: {
			displayName: 'Jméno'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<Link
					href={`/admin/klienti/${row.original.id}`}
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
					Bez účtu
				</Badge>
			</div>
		)
	},
	{
		accessorKey: 'email',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="E-mail" />
		),
		meta: {
			displayName: 'E-mail'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => row.original.email
	},
	{
		accessorKey: 'phone',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Telefon" />
		),
		meta: {
			displayName: 'Telefon'
		},
		enableGlobalFilter: false,
		enableSorting: false,
		cell: ({ row }) => {
			const phone = row.original.phone;
			return phone ? (
				<span>{phone}</span>
			) : (
				<span className="text-muted-foreground">Bez telefonu</span>
			);
		}
	},
	{
		accessorKey: 'bookingCount',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Sezení" />
		),
		meta: {
			displayName: 'Sezení'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => row.original.bookingCount
	},
	{
		accessorKey: 'lastBooking',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Poslední sezení" />
		),
		meta: {
			displayName: 'Poslední sezení'
		},
		enableGlobalFilter: false,
		enableSorting: true,
		cell: ({ row }) => {
			const lastBooking = row.original.lastBooking;
			return lastBooking ? (
				formatDate(lastBooking)
			) : (
				<span className="text-muted-foreground">Žádná sezení</span>
			);
		}
	}
];
