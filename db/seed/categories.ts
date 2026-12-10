export const seedCategories = [
	{ name: 'Úzkost' },
	{ name: 'Vztahy' },
	{ name: 'Péče o sebe' },
	{ name: 'Základy terapie' },
	{ name: 'Stres a vyhoření' },
	{ name: 'Smutek a ztráta' }
] as const satisfies { name: string }[];

export type SeedCategoryName = (typeof seedCategories)[number]['name'];
