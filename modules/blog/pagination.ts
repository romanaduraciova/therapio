export const POSTS_PER_PAGE = 6;
export const EXCERPT_LENGTH = 300;

export const parsePage = (value: string | string[] | undefined) => {
	const page = Number(value);
	return typeof value === 'string' && Number.isSafeInteger(page) && page > 1
		? page
		: 1;
};

export const getPageItems = (current: number, total: number) => {
	if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

	const items: (number | 'ellipsis')[] = [1];
	const from = Math.max(2, current - 1);
	const to = Math.min(total - 1, current + 1);
	if (from > 2) items.push('ellipsis');
	for (let page = from; page <= to; page++) items.push(page);
	if (to < total - 1) items.push('ellipsis');
	items.push(total);
	return items;
};
