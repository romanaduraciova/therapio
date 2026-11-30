type SeedBookingType = {
	name: string;
	durationMin: number;
	priceCzk: number;
	active: boolean;
};

export const seedBookingTypes: SeedBookingType[] = [
	{
		name: 'Free Introductory Call',
		durationMin: 20,
		priceCzk: 0,
		active: true
	},
	{
		name: 'Individual Therapy',
		durationMin: 50,
		priceCzk: 1200,
		active: true
	},
	{
		name: 'Extended Individual Session',
		durationMin: 80,
		priceCzk: 1800,
		active: true
	},
	{
		name: 'Couples Therapy',
		durationMin: 80,
		priceCzk: 2000,
		active: true
	},
	{
		name: 'Group Workshop',
		durationMin: 120,
		priceCzk: 900,
		active: false
	}
];
