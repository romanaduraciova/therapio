import type { Role } from '@/db/schema/user';

export type NavItem = {
	href: string;
	label: string;
	exactPath?: boolean;
	role?: Role;
};

export const clientNavItems: readonly NavItem[] = [
	{ href: '/', label: 'Home', exactPath: true },
	{ href: '/cenik', label: 'Pricing' },
	{ href: '/blog', label: 'Blog' },
	{ href: '/kontakt', label: 'Contact' },
	{ href: '/moje-rezervace', label: 'My bookings', role: 'client' },
	{ href: '/rezervace', label: 'Book a session', role: 'client' },
	{ href: '/admin', label: 'Admin', role: 'therapist' }
];

export const adminNavItems: readonly NavItem[] = [
	{ href: '/admin', label: 'Overview', exactPath: true, role: 'therapist' },
	{ href: '/admin/rezervace', label: 'Bookings', role: 'therapist' },
	{ href: '/admin/dostupnost', label: 'Availability', role: 'therapist' },
	{ href: '/admin/klienti', label: 'Clients', role: 'therapist' },
	{ href: '/admin/blog', label: 'Blog', role: 'therapist' },
	{ href: '/admin/nastaveni', label: 'Settings', role: 'therapist' }
];

export const isActiveItem = (pathname: string, { href, exactPath }: NavItem) =>
	exactPath
		? pathname === href
		: pathname === href || pathname.startsWith(`${href}/`);

export const filterNavItems = (
	items: readonly NavItem[],
	role: Role | undefined
) => items.filter(item => item.role === undefined || item.role === role);
