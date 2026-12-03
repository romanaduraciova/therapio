export const format = ['in_person', 'online'] as const;

export const status = [
	'pending',
	'confirmed',
	'completed',
	'cancelled'
] as const;

export const BOOKING_LEAD_TIME_HOURS = 24;

export const CLIENT_CANCEL_DEADLINE_HOURS = 48;

export const BLOCK_GRID_MIN = 30;

export const MAX_BLOCK_HOURS = 12;

export const BLOCK_START_HOUR = 7;

export const BLOCK_END_HOUR = 20;
