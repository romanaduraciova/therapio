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
			<DataTableColumnHeader column={column} title="Date and time" />
		),
		meta: {
			displayName: 'Date and time'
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
			<DataTableColumnHeader column={column} title="Session type" />
		),
		meta: {
			displayName: 'Session type'
		},
		enableGlobalFilter: true
	},
	{
		id: 'format',
		accessorFn: booking => formatLabels[booking.format],
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Format" />
		),
		meta: {
			displayName: 'Format'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => <FormatLabel format={row.original.format} />
	},
	{
		id: 'status',
		accessorFn: booking => statusBadges[booking.status].label,
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Status" />
		),
		meta: {
			displayName: 'Status'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => <StatusBadge status={row.original.status} />
	},
	{
		accessorKey: 'priceCzk',
		header: () => <div className="text-right">Price</div>,
		meta: {
			displayName: 'Price'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="text-right">{formatCzk(row.original.priceCzk)}</div>
		)
	}
];
