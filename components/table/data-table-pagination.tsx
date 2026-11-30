import {
	Pagination,
	PaginationContent,
	PaginationEllipsis,
	PaginationItem,
	PaginationLink,
	PaginationNext,
	PaginationPrevious
} from '@/components/ui/pagination';
import { getPageItems } from '@/modules/blog/pagination';
import type { ReactTable, RowData } from '@tanstack/react-table';
import type { MouseEvent } from 'react';

import type { DataTableFeatures } from '@/components/table/data-table-features';

type DataTablePaginationProps<TData extends RowData> = {
	table: ReactTable<DataTableFeatures, TData>;
};

const disabledProps = {
	'aria-disabled': true,
	'tabIndex': -1,
	'className': 'pointer-events-none opacity-50'
};

export function DataTablePagination<TData extends RowData>({
	table
}: DataTablePaginationProps<TData>) {
	const currentPage = table.state.pagination.pageIndex + 1;
	const totalPages = table.getPageCount();

	if (totalPages <= 1) return null;

	const goTo = (page: number) => (e: MouseEvent) => {
		e.preventDefault();
		table.setPageIndex(page - 1);
	};

	return (
		<Pagination>
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious
						href="#"
						onClick={goTo(currentPage - 1)}
						{...(!table.getCanPreviousPage() && disabledProps)}
					/>
				</PaginationItem>
				{getPageItems(currentPage, totalPages).map((item, index) =>
					item === 'ellipsis' ? (
						<PaginationItem key={`ellipsis-${index}`}>
							<PaginationEllipsis />
						</PaginationItem>
					) : (
						<PaginationItem key={item}>
							<PaginationLink
								href="#"
								isActive={item === currentPage}
								onClick={goTo(item)}
							>
								{item}
							</PaginationLink>
						</PaginationItem>
					)
				)}
				<PaginationItem>
					<PaginationNext
						href="#"
						onClick={goTo(currentPage + 1)}
						{...(!table.getCanNextPage() && disabledProps)}
					/>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	);
}
