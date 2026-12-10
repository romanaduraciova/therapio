import { BookingTypeActiveSwitch } from '@/components/admin/settings/booking-type-active-switch';
import { BookingTypeDialog } from '@/components/admin/settings/booking-type-dialog';
import { DataTableColumnHeader } from '@/components/table/data-table-column-header';
import type { DataTableFeatures } from '@/components/table/data-table-features';
import { formatPrice } from '@/lib/format';
import type { AdminBookingTypes } from '@/server/settings/queries';
import type { ColumnDef } from '@tanstack/react-table';

export const sessionTypeColumns: ColumnDef<
	DataTableFeatures,
	AdminBookingTypes[number]
>[] = [
	{
		accessorKey: 'name',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Název" />
		),
		meta: {
			displayName: 'Název'
		},
		enableGlobalFilter: true,
		cell: ({ row }) => <span className="font-medium">{row.original.name}</span>
	},
	{
		accessorKey: 'durationMin',
		header: ({ column }) => (
			<DataTableColumnHeader
				column={column}
				title="Délka (min)"
				className="justify-end"
			/>
		),
		meta: {
			displayName: 'Délka'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">{row.original.durationMin}</div>
		)
	},
	{
		accessorKey: 'priceCzk',
		header: ({ column }) => (
			<DataTableColumnHeader
				column={column}
				title="Cena (Kč)"
				className="justify-end"
			/>
		),
		meta: {
			displayName: 'Cena'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="text-right tabular-nums">
				{formatPrice(row.original.priceCzk)}
			</div>
		)
	},
	{
		accessorKey: 'active',
		header: ({ column }) => (
			<DataTableColumnHeader column={column} title="Aktivní" className="pl-8" />
		),
		meta: {
			displayName: 'Aktivní'
		},
		enableGlobalFilter: false,
		cell: ({ row }) => (
			<div className="pl-8">
				<BookingTypeActiveSwitch
					bookingTypeId={row.original.id}
					name={row.original.name}
					active={row.original.active}
				/>
			</div>
		)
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
			<div className="flex justify-end">
				<BookingTypeDialog bookingType={row.original} />
			</div>
		)
	}
];
