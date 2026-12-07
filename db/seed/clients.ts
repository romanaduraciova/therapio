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
		name: 'Anna Novaková',
		email: 'anna.novakova@example.com',
		phone: '+420 601 234 567',
		hasAccount: true,
		bookings: [
			{
				type: 'Intro Consultation',
				daysFromNow: -84,
				hour: 10,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -70,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -56,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -42,
				hour: 10,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -28,
				hour: 10,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: 7,
				hour: 10,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 84,
				text: 'Intro call. Comes in with work-related anxiety and trouble sleeping. Agreed on fortnightly sessions.'
			},
			{
				daysAgo: 56,
				text: 'Started a worry journal. Reports fewer sleepless nights.'
			},
			{
				daysAgo: 28,
				text: 'Noticeable progress. Wants to work on setting boundaries with her manager next.'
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
				type: 'Individual Therapy',
				daysFromNow: -35,
				hour: 16,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -21,
				hour: 16,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: 3,
				hour: 16,
				format: 'online',
				status: 'pending'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: 10,
				hour: 16,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 35,
				text: 'Burnout after a long project. Prefers online sessions in the evening.'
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
				type: 'Couples Therapy',
				daysFromNow: -49,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Couples Therapy',
				daysFromNow: -35,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Couples Therapy',
				daysFromNow: -14,
				hour: 17,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Couples Therapy',
				daysFromNow: 14,
				hour: 17,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 49,
				text: 'Couple struggling with communication since the birth of their second child.'
			},
			{
				daysAgo: 14,
				text: 'Practised active listening exercise. Both engaged well.'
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
				type: 'Intro Consultation',
				daysFromNow: -10,
				hour: 9,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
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
				type: 'Intro Consultation',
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
				type: 'Extended Individual Session',
				daysFromNow: -150,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Extended Individual Session',
				daysFromNow: -120,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -90,
				hour: 13,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: 8,
				hour: 9,
				format: 'in_person',
				status: 'confirmed'
			}
		],
		notes: [
			{
				daysAgo: 150,
				text: 'Grieving the loss of his father. Longer sessions requested.'
			},
			{
				daysAgo: 90,
				text: 'Feels ready to pause therapy. Door left open to return any time.'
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
				type: 'Group Workshop',
				daysFromNow: -60,
				hour: 18,
				format: 'in_person',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: -7,
				hour: 15,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Individual Therapy',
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
				type: 'Intro Consultation',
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
				type: 'Individual Therapy',
				daysFromNow: -3,
				hour: 14,
				format: 'online',
				status: 'completed'
			},
			{
				type: 'Individual Therapy',
				daysFromNow: 11,
				hour: 14,
				format: 'online',
				status: 'pending'
			}
		],
		notes: [
			{
				daysAgo: 3,
				text: 'Panic attacks on public transport. Introduced breathing techniques.'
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
				type: 'Intro Consultation',
				daysFromNow: -18,
				hour: 12,
				format: 'online',
				status: 'cancelled'
			},
			{
				type: 'Intro Consultation',
				daysFromNow: 0,
				hour: 14,
				format: 'online',
				status: 'confirmed'
			}
		],
		notes: []
	}
];
