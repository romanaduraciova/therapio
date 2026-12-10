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

type BlogPaginationProps = {
	currentPage: number;
	totalPages: number;
	categorySlug?: string;
};

const disabledProps = {
	'aria-disabled': true,
	'tabIndex': -1,
	'className': 'pointer-events-none opacity-50'
};

export const BlogPagination = ({
	currentPage,
	totalPages,
	categorySlug
}: BlogPaginationProps) => {
	if (totalPages <= 1) return null;

	const pageHref = (page: number) => {
		const params = new URLSearchParams();
		if (categorySlug) params.set('kategorie', categorySlug);
		if (page > 1) params.set('strana', String(page));
		return params.size ? `/blog?${params}` : '/blog';
	};

	return (
		<Pagination className="mt-auto">
			<PaginationContent>
				<PaginationItem>
					<PaginationPrevious
						href={pageHref(currentPage - 1)}
						{...(currentPage === 1 && disabledProps)}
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
								href={pageHref(item)}
								isActive={item === currentPage}
							>
								{item}
							</PaginationLink>
						</PaginationItem>
					)
				)}
				<PaginationItem>
					<PaginationNext
						href={pageHref(currentPage + 1)}
						{...(currentPage === totalPages && disabledProps)}
					/>
				</PaginationItem>
			</PaginationContent>
		</Pagination>
	);
};
