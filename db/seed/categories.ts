export const seedCategories = [
	{ name: 'Anxiety' },
	{ name: 'Relationships' },
	{ name: 'Self-care' },
	{ name: 'Therapy Basics' },
	{ name: 'Stress & Burnout' },
	{ name: 'Grief' }
] as const satisfies { name: string }[];

export type SeedCategoryName = (typeof seedCategories)[number]['name'];
