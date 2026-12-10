type SeedBookingType = {
	name: string;
	durationMin: number;
	priceCzk: number;
	active: boolean;
};

export const seedBookingTypes: SeedBookingType[] = [
	{
		name: 'Úvodní konzultace',
		durationMin: 30,
		priceCzk: 600,
		active: true
	},
	{
		name: 'Individuální terapie',
		durationMin: 50,
		priceCzk: 1200,
		active: true
	},
	{
		name: 'Párová terapie',
		durationMin: 75,
		priceCzk: 1800,
		active: true
	},
	{
		name: 'Prodloužené individuální sezení',
		durationMin: 80,
		priceCzk: 1800,
		active: false
	},
	{
		name: 'Skupinový workshop',
		durationMin: 120,
		priceCzk: 900,
		active: false
	}
];
