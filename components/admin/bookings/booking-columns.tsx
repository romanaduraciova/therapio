import { BookingActionsCell } from '@/components/admin/bookings/booking-actions-cell';
import { FormatLabel } from '@/components/booking/format-label';
import { StatusBadge, statusBadges } from '@/components/booking/status-badge';
import { formatLabels } from '@/components/booking/types';
import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/datetime';
import { formatCzk } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { AdminBookings } from '@/server/bookings/queries';
import type { ColumnDef } from '@tanstack/react-table';
import Link from 'next/link';

export const bookingColumns: ColumnDef<
	DataTableFeatures,
	AdminBookings[number]
>[] = [
	{
		accessorKey: 'startsAt',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Datum a čas" />
		),
		meta: {
			displayName: 'Datum a čas'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<span
				className={cn(
					'font-medium',
					row.original.status === 'cancelled' && 'line-through'
				)}
			>
				{formatDateTime(row.original.startsAt)}
			</span>
		)
	},
	{
		id: 'client',
		accessorFn: booking => booking.client.name,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Klient" />
		),
		meta: {
			displayName: 'Klient'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => (
			<div className="flex items-center gap-2">
				<Link
					href={`/admin/klienti/${row.original.client.id}`}
					className="hover:underline"
				>
					{row.original.client.name}
				</Link>
				{!row.original.client.hasAccount && (
					<Badge className="translate-y-[0.5px]">Bez účtu</Badge>
				)}
			</div>
		)
	},
	{
		id: 'type',
		accessorFn: booking => booking.bookingType.name,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Typ sezení" />
		),
		meta: {
			displayName: 'Typ sezení'
		},
		enableGlobalFilter: false
	},
	{
		id: 'format',
		accessorFn: booking => formatLabels[booking.format],
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Forma" />
		),
		meta: {
			displayName: 'Forma'
		},
		enableGlobalFilter: false,
		enableSorting: false,
		cell: ({ row }) => <FormatLabel format={row.original.format} />
	},
	{
		accessorKey: 'priceCzk',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Cena" />
		),
		meta: {
			displayName: 'Cena'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => formatCzk(row.original.priceCzk)
	},
	{
		id: 'status',
		accessorFn: booking => statusBadges[booking.status].label,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Stav" />
		),
		meta: {
			displayName: 'Stav'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => <StatusBadge status={row.original.status} />
	},
	{
		id: 'actions',
		enableSorting: false,
		enableHiding: false,
		cell: ({ row }) => <BookingActionsCell booking={row.original} />
	}
];
