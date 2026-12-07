type SeedAvailability = {
	days: number;
	workingDays: number[];
	blocks: { fromHour: number; toHour: number }[];
};

export const seedAvailability: SeedAvailability = {
	days: 14,
	workingDays: [1, 2, 3, 4, 5],
	blocks: [
		{ fromHour: 9, toHour: 12 },
		{ fromHour: 13, toHour: 19 }
	]
};
