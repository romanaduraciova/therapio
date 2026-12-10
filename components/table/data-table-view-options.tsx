'use client';

import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import type { Column, RowData, Table } from '@tanstack/react-table';
import { Settings2 } from 'lucide-react';

export function DataTableViewOptions<TData extends RowData>({
	table
}: {
	table: Table<DataTableFeatures, TData>;
}) {
	const getColumnDisplayName = (
		column: Column<DataTableFeatures, TData, unknown>
	) => {
		const columnDef = column.columnDef;
		return columnDef.meta?.displayName;
	};

	return (
		<DropdownMenu>
			<DropdownMenuTrigger
				render={
					<Button
						variant="outline"
						size="sm"
						className="max-sm:w-9 max-sm:px-0"
					>
						<Settings2 />
						<span className="max-sm:sr-only">Sloupce</span>
					</Button>
				}
			/>
			<DropdownMenuContent align="end" className="w-fit max-w-62.5">
				{table
					.getAllColumns()
					.filter(
						column =>
							typeof column.accessorFn !== 'undefined' && column.getCanHide()
					)
					.map(column => (
						<DropdownMenuCheckboxItem
							key={column.id}
							className="capitalize"
							checked={column.getIsVisible()}
							onCheckedChange={value => column.toggleVisibility(!!value)}
						>
							{getColumnDisplayName(column)}
						</DropdownMenuCheckboxItem>
					))}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
