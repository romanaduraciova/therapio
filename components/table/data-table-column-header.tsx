import type { DataTableFeatures } from '@/components/table/data-table-features';
import { Button } from '@/components/ui/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import type { Column, RowData } from '@tanstack/react-table';
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from 'lucide-react';

type DataTableColumnHeaderProps<TData extends RowData, TValue> = {
	column: Column<DataTableFeatures, TData, TValue>;
	title: string;
} & React.HTMLAttributes<HTMLDivElement>;

export function DataTableColumnHeader<TData extends RowData, TValue>({
	column,
	title,
	className
}: DataTableColumnHeaderProps<TData, TValue>) {
	if (!column.getCanSort()) {
		return <div className={className}>{title}</div>;
	}

	return (
		<div className={cn('flex items-center', '-ml-2', className)}>
			<DropdownMenu>
				<DropdownMenuTrigger
					render={
						<Button variant="ghost" size="sm" className="px-2">
							<span>{title}</span>
							{column.getIsSorted() === 'desc' ? (
								<ArrowDown className="size-3.5" />
							) : column.getIsSorted() === 'asc' ? (
								<ArrowUp className="size-3.5" />
							) : (
								<ChevronsUpDown className="size-3.5" />
							)}
						</Button>
					}
				/>
				<DropdownMenuContent align="start">
					<DropdownMenuItem onClick={() => column.toggleSorting(false)}>
						<ArrowUp className="size-3.5" />
						Ascending
					</DropdownMenuItem>
					<DropdownMenuItem onClick={() => column.toggleSorting(true)}>
						<ArrowDown className="size-3.5" />
						Descending
					</DropdownMenuItem>
					<DropdownMenuSeparator />
					<DropdownMenuItem
						disabled={!column.getCanHide()}
						onClick={() => column.toggleVisibility(false)}
					>
						<EyeOff className="size-3.5" />
						Hide
					</DropdownMenuItem>
				</DropdownMenuContent>
			</DropdownMenu>
		</div>
	);
}
