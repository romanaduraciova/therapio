'use client';

import { signOut, useSession } from '@/lib/auth-client';
import { LogIn, LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from './ui/button';

export const AuthButton = () => {
	const router = useRouter();
	const { data: session, isPending } = useSession();
	const [loading, setLoading] = useState(false);

	const handleClick = async () => {
		if (!session) {
			const { pathname, search } = window.location;
			if (pathname !== '/prihlaseni') {
				const callbackUrl = encodeURIComponent(pathname + search);
				router.push(`/prihlaseni?navrat=${callbackUrl}`);
			}
			return;
		}

		setLoading(true);
		await signOut({
			fetchOptions: {
				onSuccess: () => {
					toast.success('Byli jste odhlášeni');
					router.refresh();
				},
				onError: () => {
					toast.error('Odhlášení se nezdařilo. Zkuste to prosím znovu.');
				}
			}
		});
		setLoading(false);
	};

	return (
		<Button
			size="sm"
			className="gap-2"
			onClick={handleClick}
			disabled={isPending || loading}
		>
			{session ? (
				<>
					<LogOut data-icon="inline-start" />
					Odhlásit se
				</>
			) : (
				<>
					<LogIn data-icon="inline-start" />
					Přihlásit se
				</>
			)}
		</Button>
	);
};
