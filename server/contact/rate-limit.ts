import 'server-only';
import {
	CONTACT_GLOBAL_LIMIT,
	CONTACT_GLOBAL_WINDOW_MIN,
	CONTACT_PER_IP_LIMIT,
	CONTACT_PER_IP_WINDOW_MIN
} from '@/modules/contact/constants';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import { headers } from 'next/headers';

const isConfigured = Boolean(
	(process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL) &&
	(process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN)
);

const redis = isConfigured ? Redis.fromEnv() : null;

const perIpLimit = redis
	? new Ratelimit({
			redis,
			prefix: 'therapio:contact:ip',
			limiter: Ratelimit.slidingWindow(
				CONTACT_PER_IP_LIMIT,
				`${CONTACT_PER_IP_WINDOW_MIN} m`
			)
		})
	: null;

const globalLimit = redis
	? new Ratelimit({
			redis,
			prefix: 'therapio:contact:global',
			limiter: Ratelimit.slidingWindow(
				CONTACT_GLOBAL_LIMIT,
				`${CONTACT_GLOBAL_WINDOW_MIN} m`
			)
		})
	: null;

const getClientIp = async () => {
	const requestHeaders = await headers();
	const candidates = [
		requestHeaders.get('x-forwarded-for')?.split(',')[0],
		requestHeaders.get('x-real-ip')
	];

	return candidates.map(value => value?.trim()).find(Boolean) ?? 'unknown';
};

export const takeContactAttempt = async () => {
	if (!perIpLimit || !globalLimit) {
		console.warn('Upstash Redis is not configured, skipping rate limit');
		return true;
	}

	const ip = await getClientIp();
	const fromIp = await perIpLimit.limit(ip);

	if (!fromIp.success) {
		return false;
	}

	const total = await globalLimit.limit('all');

	return total.success;
};
