import type { Role } from '@/db/schema/user';

export type NavItem = {
	href: string;
	label: string;
	exactPath?: boolean;
	role?: Role;
};

export const clientNavItems: readonly NavItem[] = [
	{ href: '/', label: 'Domů', exactPath: true },
	{ href: '/cenik', label: 'Ceník' },
	{ href: '/blog', label: 'Blog' },
	{ href: '/kontakt', label: 'Kontakt' },
	{ href: '/moje-rezervace', label: 'Moje rezervace', role: 'client' },
	{ href: '/rezervace', label: 'Rezervovat sezení', role: 'client' },
	{ href: '/admin', label: 'Administrace', role: 'therapist' }
];

export const adminNavItems: readonly NavItem[] = [
	{ href: '/admin', label: 'Přehled', exactPath: true, role: 'therapist' },
	{ href: '/admin/rezervace', label: 'Rezervace', role: 'therapist' },
	{ href: '/admin/dostupnost', label: 'Dostupnost', role: 'therapist' },
	{ href: '/admin/klienti', label: 'Klienti', role: 'therapist' },
	{ href: '/admin/blog', label: 'Blog', role: 'therapist' },
	{ href: '/admin/nastaveni', label: 'Nastavení', role: 'therapist' }
];

export const isActiveItem = (pathname: string, { href, exactPath }: NavItem) =>
	exactPath
		? pathname === href
		: pathname === href || pathname.startsWith(`${href}/`);

export const filterNavItems = (
	items: readonly NavItem[],
	role: Role | undefined
) => items.filter(item => item.role === undefined || item.role === role);
