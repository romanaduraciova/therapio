import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import type { BookingStatus } from '@/modules/booking/status';
import type { ClientDetails } from '@/server/clients/queries';
import type { ColumnDef } from '@tanstack/react-table';
import { MapPin, Video } from 'lucide-react';
import type { ComponentProps } from 'react';

const statusBadges: Record<
	BookingStatus,
	{ label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
	pending: { label: 'Pending confirmation', variant: 'outline' },
	confirmed: { label: 'Confirmed', variant: 'default' },
	completed: { label: 'Completed', variant: 'secondary' },
	cancelled: { label: 'Cancelled', variant: 'destructive' }
};

const formatLabels = { online: 'Online', in_person: 'In person' };

const priceFormatter = new Intl.NumberFormat('en-US');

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
		cell: ({ row }) => (
			<span className="flex items-center gap-2">
				{row.original.format === 'online' ? (
					<Video className="text-muted-foreground size-4" />
				) : (
					<MapPin className="text-muted-foreground size-4" />
				)}
				{formatLabels[row.original.format]}
			</span>
		)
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
		cell: ({ row }) => {
			const status = statusBadges[row.original.status];
			return <Badge variant={status.variant}>{status.label}</Badge>;
		}
	},
	{
		accessorKey: 'priceCzk',
		header: () => <div className="text-right">Price</div>,
		meta: {
			displayName: 'Price'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="text-right">
				{priceFormatter.format(row.original.priceCzk)} CZK
			</div>
		)
	}
];
