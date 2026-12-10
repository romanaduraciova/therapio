import 'server-only';
import { db } from '@/db';
import { type Role } from '@/db/schema/user';
import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { forbidden, redirect } from 'next/navigation';
import { connection } from 'next/server';
import { cache } from 'react';

export const getCurrentUser = cache(async () => {
	await connection();
	const session = await auth.api.getSession({ headers: await headers() });

	if (!session) {
		return null;
	}

	return (
		(await db.query.user.findFirst({
			where: (user, { eq }) => eq(user.id, session.user.id),
			columns: { id: true, name: true, email: true, role: true }
		})) ?? null
	);
});

export const requireRole = async (role: Role) => {
	const user = await getCurrentUser();

	if (!user) {
		redirect('/prihlaseni');
	}

	if (user.role !== role) {
		forbidden();
	}

	return user;
};

export const authorizeTherapist = async () => {
	const user = await getCurrentUser();

	if (!user) {
		return 'UNAUTHORIZED' as const;
	}

	return user.role === 'therapist' ? null : ('FORBIDDEN' as const);
};
