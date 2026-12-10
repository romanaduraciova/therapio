import { FormatLabel } from '@/components/booking/format-label';
import { StatusBadge, statusBadges } from '@/components/booking/status-badge';
import { formatLabels } from '@/components/booking/types';
import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { formatDateTime } from '@/lib/datetime';
import { formatCzk } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ClientDetails } from '@/server/clients/queries';
import type { ColumnDef } from '@tanstack/react-table';

export const clientSessionColumns: ColumnDef<
	DataTableFeatures,
	ClientDetails['bookings'][number]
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
		id: 'type',
		accessorFn: booking => booking.bookingType.name,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Typ sezení" />
		),
		meta: {
			displayName: 'Typ sezení'
		},
		enableGlobalFilter: true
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
		enableGlobalFilter: true,
		cell: ({ row }) => <FormatLabel format={row.original.format} />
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
		enableGlobalFilter: true,
		cell: ({ row }) => <StatusBadge status={row.original.status} />
	},
	{
		accessorKey: 'priceCzk',
		header: () => <div className="text-right">Cena</div>,
		meta: {
			displayName: 'Cena'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="text-right">{formatCzk(row.original.priceCzk)}</div>
		)
	}
];
