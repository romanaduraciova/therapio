type SeedBookingType = {
	name: string;
	durationMin: number;
	priceCzk: number;
	active: boolean;
};

export const seedBookingTypes: SeedBookingType[] = [
	{
		name: 'Free Introductory Call',
		durationMin: 30,
		priceCzk: 600,
		active: true
	},
	{
		name: 'Individual Therapy',
		durationMin: 50,
		priceCzk: 1200,
		active: true
	},
	{
		name: 'Couples Therapy',
		durationMin: 75,
		priceCzk: 1800,
		active: true
	},
	{
		name: 'Extended Individual Session',
		durationMin: 80,
		priceCzk: 1800,
		active: false
	},
	{
		name: 'Group Workshop',
		durationMin: 120,
		priceCzk: 900,
		active: false
	}
];
