'use client';

import {
	dataTableFeatures,
	type DataTableFeatures
} from '@/components/table/data-table-features';
import { DataTablePagination } from '@/components/table/data-table-pagination';
import { DataTableViewOptions } from '@/components/table/data-table-view-options';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import {
	flexRender,
	useTable,
	type ColumnDef,
	type RowData
} from '@tanstack/react-table';
import { type ReactNode, useCallback, useEffect, useRef } from 'react';

type DataTableProps<TData extends RowData> = {
	columns: ColumnDef<DataTableFeatures, TData, unknown>[];
	data: TData[];
	onRowClick?: (row: TData) => void;
	isLoading: boolean;
	empty?: string;
	searchLabel?: string;
	searchPlaceholder?: string;
	toolbar?: ReactNode;
	rowClassName?: (row: TData) => string | undefined;
};

export function DataTable<TData extends RowData>({
	columns,
	data,
	onRowClick,
	isLoading,
	empty = 'Žádná data',
	searchLabel = 'Hledat',
	searchPlaceholder = 'Hledat…',
	toolbar,
	rowClassName
}: DataTableProps<TData>) {
	const table = useTable({
		features: dataTableFeatures,
		columns,
		data,
		autoResetPageIndex: true
	});

	const globalFilter = table.state.globalFilter as string | undefined;

	const wrapperRef = useRef<HTMLDivElement>(null);
	const headerRef = useRef<HTMLTableSectionElement>(null);
	const paginationRef = useRef<HTMLDivElement>(null);

	const updatePageSize = useCallback(() => {
		requestAnimationFrame(() => {
			const wrapper = wrapperRef.current;
			const header = headerRef.current;
			const pagination = paginationRef.current;
			if (!wrapper || !header || !pagination) return;

			const firstRow = wrapper.querySelector('tbody tr');
			if (!firstRow) return;

			const rowHeight = (firstRow as HTMLElement).clientHeight;
			const GAP = 16;
			const BUFFER = 8;

			const availableHeight =
				wrapper.clientHeight -
				header.clientHeight -
				pagination.clientHeight -
				GAP -
				BUFFER;

			const newPageSize = Math.max(1, Math.floor(availableHeight / rowHeight));
			table.setPageSize(newPageSize);
		});
	}, [table]);

	useEffect(() => {
		const wrapper = wrapperRef.current;
		if (!wrapper) return;
		const observer = new ResizeObserver(updatePageSize);
		observer.observe(wrapper);
		return () => observer.disconnect();
	}, [updatePageSize]);

	useEffect(() => {
		window.visualViewport?.addEventListener('resize', updatePageSize);
		return () =>
			window.visualViewport?.removeEventListener('resize', updatePageSize);
	}, [updatePageSize]);

	useEffect(() => {
		updatePageSize();
	}, [updatePageSize, isLoading, data]);

	const pageSize = table.atoms.pagination.get().pageSize;

	return (
		<div className="flex h-full flex-col gap-2">
			<div className="flex flex-row items-center justify-between gap-2">
				<div className="flex flex-1 flex-wrap items-center gap-2">
					{toolbar}
					<Input
						aria-label={searchLabel}
						placeholder={searchPlaceholder}
						value={globalFilter ?? ''}
						onChange={event => {
							table.setGlobalFilter(String(event.target.value));
						}}
						className="max-w-56 sm:max-w-xs"
					/>
				</div>
				{table
					.getAllColumns()
					.filter(
						column =>
							typeof column.accessorFn !== 'undefined' && column.getCanHide()
					).length > 0 ? (
					<DataTableViewOptions table={table} />
				) : (
					''
				)}
			</div>
			<div
				ref={wrapperRef}
				className="flex min-h-0 flex-1 flex-col justify-between gap-4 overflow-hidden"
			>
				<div className="flex flex-col overflow-hidden border">
					<Table className="overflow-hidden">
						<TableHeader className="bg-muted/50" ref={headerRef}>
							{table.getHeaderGroups().map(headerGroup => (
								<TableRow key={headerGroup.id}>
									{headerGroup.headers.map(header => (
										<TableHead key={header.id}>
											{header.isPlaceholder
												? null
												: flexRender(
														header.column.columnDef.header,
														header.getContext()
													)}
										</TableHead>
									))}
								</TableRow>
							))}
						</TableHeader>
						<TableBody>
							{isLoading ? (
								[...(Array(pageSize) as number[])].map((_, row) => (
									<TableRow key={row}>
										{columns.map((_, column) => (
											<TableCell key={column}>
												<Skeleton className="h-9 w-full" />
											</TableCell>
										))}
									</TableRow>
								))
							) : table.getRowModel().rows?.length ? (
								table.getRowModel().rows.map(row => (
									<TableRow
										key={row.id}
										data-state={row.getIsSelected() && 'selected'}
										className={cn(
											'hover:bg-muted/50 text-xs transition xl:text-sm',
											onRowClick && 'cursor-pointer',
											rowClassName?.(row.original)
										)}
										onClick={event => {
											const target = event.target as Element;

											if (
												!onRowClick ||
												!event.currentTarget.contains(target) ||
												target.closest('a, button, input, [role="checkbox"]')
											) {
												return;
											}

											onRowClick(row.original);
										}}
									>
										{row.getVisibleCells().map(cell => (
											<TableCell key={cell.id} className="max-2xl:p-1.5">
												{flexRender(
													cell.column.columnDef.cell,
													cell.getContext()
												)}
											</TableCell>
										))}
									</TableRow>
								))
							) : (
								<TableRow>
									<TableCell
										colSpan={columns.length}
										className="h-24 text-center"
									>
										{empty}
									</TableCell>
								</TableRow>
							)}
						</TableBody>
					</Table>
				</div>
				<div ref={paginationRef} className="flex">
					<DataTablePagination table={table} />
				</div>
			</div>
		</div>
	);
}
