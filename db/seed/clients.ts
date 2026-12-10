import type { Format, Status } from '../schema';

type SeedBooking = {
	type: string;
	daysFromNow: number;
	hour: number;
	format: Format;
	status: Status;
};

type SeedNote = {
	daysAgo: number;
	text: string;
};

type SeedClient = {
	name: string;
	email: string;
	phone: string | null;
	hasAccount: boolean;
	bookings: SeedBooking[];
	notes: SeedNote[];
};

export const seedClients: SeedClient[] = [
	{
		name: 'Anna Nováková',
		email: 'anna.novakova@example.com',
		phone: '+420 601 234 567',
		hasAccount: true,
		bookings: [
			{
				type: 'Úvodní konzultace',
				daysFromNow: -84,
				hour: 10,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -70,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -56,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -42,
				hour: 10,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -28,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 7,
				hour: 10,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 84,
				text: 'Úvodní konzultace. Přichází s úzkostí související s prací a s potížemi se spánkem. Domluvily jsme se na sezeních jednou za 14 dní.'
			},
			{
				daysAgo: 56,
				text: 'Začala si psát deník starostí. Uvádí méně probdělých nocí.'
			},
			{
				daysAgo: 28,
				text: 'Výrazný pokrok. Příště chce pracovat na stanovování hranic vůči svému nadřízenému.'
			}
		]
	},
	{
		name: 'Tomáš Dvořák',
		email: 'tomas.dvorak@example.com',
		phone: '+420 602 345 678',
		hasAccount: true,
		bookings: [
			{
				type: 'Individuální terapie',
				daysFromNow: -35,
				hour: 16,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -21,
				hour: 16,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 3,
				hour: 16,
				format: 'online',
				status: 'pending'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 10,
				hour: 16,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 35,
				text: 'Vyhoření po dlouhém projektu. Preferuje online sezení ve večerních hodinách.'
			}
		]
	},
	{
		name: 'Kateřina a Petr Svobodovi',
		email: 'svobodovi@example.com',
		phone: '+420 603 456 789',
		hasAccount: true,
		bookings: [
			{
				type: 'Párová terapie',
				daysFromNow: -49,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Párová terapie',
				daysFromNow: -35,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Párová terapie',
				daysFromNow: -14,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Párová terapie',
				daysFromNow: 14,
				hour: 17,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 49,
				text: 'Pár má od narození druhého dítěte potíže v komunikaci.'
			},
			{
				daysAgo: 14,
				text: 'Procvičovali jsme aktivní naslouchání. Oba se dobře zapojili.'
			}
		]
	},
	{
		name: 'Jakub Procházka',
		email: 'jakub.prochazka@example.com',
		phone: null,
		hasAccount: false,
		bookings: [
			{
				type: 'Úvodní konzultace',
				daysFromNow: -10,
				hour: 9,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 5,
				hour: 9,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: []
	},
	{
		name: 'Lucie Černá',
		email: 'lucie.cerna@example.com',
		phone: '+420 604 567 890',
		hasAccount: false,
		bookings: [
			{
				type: 'Úvodní konzultace',
				daysFromNow: 2,
				hour: 11,
				format: 'online',
				status: 'pending'
			}
		],
		notes: []
	},
	{
		name: 'Martin Veselý',
		email: 'martin.vesely@example.com',
		phone: '+420 605 678 901',
		hasAccount: true,
		bookings: [
			{
				type: 'Prodloužené individuální sezení',
				daysFromNow: -150,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Prodloužené individuální sezení',
				daysFromNow: -120,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -90,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 8,
				hour: 9,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 150,
				text: 'Truchlí po ztrátě otce. Požádal o delší sezení.'
			},
			{
				daysAgo: 90,
				text: 'Cítí se připraven terapii přerušit. Může se kdykoli vrátit.'
			}
		]
	},
	{
		name: 'Eva Horáková',
		email: 'eva.horakova@example.com',
		phone: '+420 606 789 012',
		hasAccount: true,
		bookings: [
			{
				type: 'Skupinový workshop',
				daysFromNow: -60,
				hour: 18,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: -7,
				hour: 15,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 4,
				hour: 15,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: []
	},
	{
		name: 'Ondřej Kučera',
		email: 'ondrej.kucera@example.com',
		phone: null,
		hasAccount: true,
		bookings: [
			{
				type: 'Úvodní konzultace',
				daysFromNow: 1,
				hour: 13,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: []
	},
	{
		name: 'Barbora Marková',
		email: 'barbora.markova@example.com',
		phone: '+420 607 890 123',
		hasAccount: false,
		bookings: [
			{
				type: 'Individuální terapie',
				daysFromNow: -3,
				hour: 14,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individuální terapie',
				daysFromNow: 11,
				hour: 14,
				format: 'online',
				status: 'pending'
			}
		],
		notes: [
			{
				daysAgo: 3,
				text: 'Panické ataky v MHD. Představila jsem jí dýchací techniky.'
			}
		]
	},
	{
		name: 'Filip Pokorný',
		email: 'filip.pokorny@example.com',
		phone: '+420 608 901 234',
		hasAccount: false,
		bookings: [
			{
				type: 'Úvodní konzultace',
				daysFromNow: -18,
				hour: 12,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Úvodní konzultace',
				daysFromNow: 0,
				hour: 14,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: []
	}
];
