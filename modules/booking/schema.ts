import { daysBetween, minutesSinceMidnight, toDateKey } from '@/lib/datetime';
import {
	BLOCK_END_HOUR,
	BLOCK_GRID_MIN,
	BLOCK_START_HOUR,
	MAX_BLOCK_HOURS,
	format
} from '@/modules/booking/constants';
import { z } from 'zod';

export const monthKeySchema = z
	.string()
	.regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Měsíc musí být ve formátu RRRR-MM');

export const dateKeySchema = z
	.string()
	.regex(/^\d{4}-\d{2}-\d{2}$/, 'Datum musí být ve formátu RRRR-MM-DD');

export const freeSlotsQuerySchema = z.object({
	typeId: z.uuid(),
	month: monthKeySchema,
	excludeBookingId: z.uuid().optional()
});
export type FreeSlotsQuery = z.infer<typeof freeSlotsQuerySchema>;

export const slotSchema = z.object({
	startsAt: z.coerce.date(),
	endsAt: z.coerce.date(),
	available: z.boolean()
});

export const freeSlotsResponseSchema = z.object({
	days: z.array(
		z.object({
			date: dateKeySchema,
			slots: z.array(slotSchema)
		})
	)
});
export type FreeSlotsResponse = z.infer<typeof freeSlotsResponseSchema>;

export const createBookingSchema = z.object({
	typeId: z.uuid(),
	startsAt: z.date(),
	format: z.enum(format)
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const bookingIdSchema = z.object({ bookingId: z.uuid() });
export type BookingIdInput = z.infer<typeof bookingIdSchema>;

export const bookingActionErrors = [
	'UNAUTHORIZED',
	'FORBIDDEN',
	'INVALID_INPUT',
	'SESSION_TYPE_NOT_FOUND',
	'SLOT_UNAVAILABLE',
	'TRY_AGAIN',
	'BOOKING_NOT_FOUND',
	'INVALID_STATUS',
	'TOO_LATE_TO_CANCEL',
	'CLIENT_NOT_FOUND',
	'EMAIL_TAKEN',
	'BLOCK_NOT_FOUND',
	'BLOCK_OVERLAP',
	'BLOCK_HAS_BOOKINGS',
	'BOOKINGS_OUTSIDE_BLOCK'
] as const;
export type BookingActionErrorCode = (typeof bookingActionErrors)[number];

export type BookingActionResult<T = Record<never, never>> =
	| ({ ok: true } & T)
	| { ok: false; error: BookingActionErrorCode };

export type CreateBookingResult = BookingActionResult<{ bookingId: string }>;

export const bookingClientSchema = z.discriminatedUnion('kind', [
	z.object({ kind: z.literal('existing'), clientId: z.string().min(1) }),
	z.object({
		kind: z.literal('new'),
		name: z.string().trim().min(1).max(100),
		email: z.email().trim().toLowerCase(),
		phone: z
			.string()
			.trim()
			.max(30)
			.optional()
			.transform(value => (value === '' ? undefined : value))
	})
]);
export type BookingClientInput = z.infer<typeof bookingClientSchema>;

export const createBookingForClientSchema = createBookingSchema.extend({
	client: bookingClientSchema
});
export type CreateBookingForClientInput = z.infer<
	typeof createBookingForClientSchema
>;

export type CreateBookingForClientResult = BookingActionResult<{
	bookingId: string;
	clientId: string;
}>;

export const rescheduleBookingSchema = z.object({
	bookingId: z.uuid(),
	startsAt: z.date()
});
export type RescheduleBookingInput = z.infer<typeof rescheduleBookingSchema>;

const MAX_RANGE_DAYS = 62;

export const availabilityQuerySchema = z
	.object({
		from: dateKeySchema,
		to: dateKeySchema
	})
	.refine(
		({ from, to }) => from < to,
		'Začátek rozsahu musí být před jeho koncem'
	)
	.refine(
		({ from, to }) => daysBetween(from, to) <= MAX_RANGE_DAYS,
		`Rozsah může mít nejvýše ${MAX_RANGE_DAYS} dní`
	);
export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;

const isOnBlockGrid = (date: Date) =>
	date.getTime() % (BLOCK_GRID_MIN * 60_000) === 0;

export const blockRangeSchema = z
	.object({
		startsAt: z.date(),
		endsAt: z.date()
	})
	.refine(({ startsAt, endsAt }) => startsAt < endsAt, {
		message: 'Blok musí končit až po svém začátku',
		path: ['endsAt']
	})
	.refine(
		({ startsAt, endsAt }) => isOnBlockGrid(startsAt) && isOnBlockGrid(endsAt),
		`Blok musí začínat i končit na násobku ${BLOCK_GRID_MIN} minut`
	)
	.refine(
		({ startsAt, endsAt }) =>
			endsAt.getTime() - startsAt.getTime() <= MAX_BLOCK_HOURS * 3_600_000,
		{
			message: `Blok může trvat nejvýše ${MAX_BLOCK_HOURS} hodin`,
			path: ['endsAt']
		}
	)
	.refine(
		({ startsAt, endsAt }) =>
			toDateKey(startsAt) === toDateKey(endsAt) &&
			minutesSinceMidnight(startsAt) >= BLOCK_START_HOUR * 60 &&
			minutesSinceMidnight(endsAt) <= BLOCK_END_HOUR * 60,
		`Blok musí být v rámci jednoho dne mezi ${BLOCK_START_HOUR}:00 a ${BLOCK_END_HOUR}:00`
	);
export type BlockRangeInput = z.infer<typeof blockRangeSchema>;

export const blockIdSchema = z.object({ blockId: z.uuid() });
export type BlockIdInput = z.infer<typeof blockIdSchema>;

export const updateBlockSchema = z.intersection(
	blockIdSchema,
	blockRangeSchema
);
export type UpdateBlockInput = z.infer<typeof updateBlockSchema>;

export type CreateBlockResult = BookingActionResult<{ blockId: string }>;

export const timeKeySchema = z
	.string()
	.regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Čas musí být ve formátu HH:mm');

const timeKeyToMinutes = (time: string) => {
	const [hours, minutes] = time.split(':').map(Number);
	return hours * 60 + minutes;
};

export const blockFormSchema = z
	.object({
		date: dateKeySchema,
		startTime: timeKeySchema,
		endTime: timeKeySchema
	})
	.refine(({ startTime, endTime }) => startTime < endTime, {
		message: 'Blok musí končit až po svém začátku',
		path: ['endTime']
	})
	.refine(
		({ startTime, endTime }) =>
			timeKeyToMinutes(endTime) - timeKeyToMinutes(startTime) <=
			MAX_BLOCK_HOURS * 60,
		{
			message: `Blok může trvat nejvýše ${MAX_BLOCK_HOURS} hodin`,
			path: ['endTime']
		}
	);
export type BlockFormInput = z.infer<typeof blockFormSchema>;
