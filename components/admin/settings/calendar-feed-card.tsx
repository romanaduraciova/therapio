'use client';

import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogOverlay,
	AlertDialogPortal,
	AlertDialogTitle,
	AlertDialogTrigger
} from '@/components/ui/alert-dialog';
import { Button, buttonVariants } from '@/components/ui/button';
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { regenerateCalendarFeedTokenAction } from '@/server/settings/actions';
import { CalendarPlus, Copy, RefreshCw } from 'lucide-react';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';

type CalendarFeedCardProps = {
	feedUrl: string | null;
	hasPaymentSettings: boolean;
};

const useRegenerate = (onDone?: () => void) => {
	const [isPending, startTransition] = useTransition();

	const regenerate = () =>
		startTransition(async () => {
			const result = await regenerateCalendarFeedTokenAction();

			if (!result.ok) {
				toast.error(
					result.error === 'PAYMENT_SETTINGS_MISSING'
						? 'Nejprve uložte platební údaje'
						: 'Adresu odběru se nepodařilo vytvořit, zkuste to prosím znovu'
				);
				return;
			}

			toast.success('Nová adresa odběru byla vytvořena');
			onDone?.();
		});

	return [isPending, regenerate] as const;
};

const RegenerateButton = () => {
	const [open, setOpen] = useState(false);
	const [isPending, regenerate] = useRegenerate(() => setOpen(false));

	return (
		<AlertDialog
			open={open}
			onOpenChange={nextOpen => {
				if (!isPending) {
					setOpen(nextOpen);
				}
			}}
		>
			<AlertDialogTrigger
				render={
					<Button variant="outline" size="sm">
						<RefreshCw /> Vygenerovat novou adresu
					</Button>
				}
			/>
			<AlertDialogPortal>
				<AlertDialogOverlay forceRender />
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>
							Vygenerovat novou adresu odběru?
						</AlertDialogTitle>
						<AlertDialogDescription>
							Současná adresa okamžitě přestane fungovat. Kalendáře, které ji
							odebírají, se přestanou aktualizovat, dokud je znovu nepřihlásíte
							k odběru nové adresy.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm" disabled={isPending}>
							Zrušit
						</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							disabled={isPending}
							onClick={regenerate}
						>
							{isPending && <Spinner />}
							Vygenerovat
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialogPortal>
		</AlertDialog>
	);
};

const GenerateButton = () => {
	const [isPending, regenerate] = useRegenerate();

	return (
		<Button size="sm" disabled={isPending} onClick={regenerate}>
			{isPending && <Spinner />}
			Vytvořit adresu odběru
		</Button>
	);
};

const FeedUrl = ({ feedUrl }: { feedUrl: string }) => {
	const onCopy = async () => {
		await navigator.clipboard.writeText(feedUrl);
		toast.success('Adresa odběru byla zkopírována');
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-2 sm:flex-row">
				<Input
					readOnly
					value={feedUrl}
					aria-label="Adresa odběru kalendáře"
					className="font-mono text-xs"
					onFocus={event => event.currentTarget.select()}
				/>
				<Button variant="outline" size="sm" onClick={onCopy}>
					<Copy /> Kopírovat
				</Button>
			</div>

			<p className="text-muted-foreground text-sm">
				Google Kalendář: Další kalendáře → + → Z adresy URL, pak vložte adresu.
				Adresu nikomu nesdílejte, kdokoli ji zná, uvidí vaše sezení.
			</p>

			<div className="flex flex-wrap gap-2">
				<a
					href={feedUrl.replace(/^https?:/, 'webcal:')}
					className={buttonVariants({ size: 'sm' })}
				>
					<CalendarPlus /> Odebírat v Kalendáři Apple
				</a>
				<RegenerateButton />
			</div>
		</div>
	);
};

export const CalendarFeedCard = ({
	feedUrl,
	hasPaymentSettings
}: CalendarFeedCardProps) => (
	<Card>
		<CardHeader>
			<CardTitle>Odběr kalendáře</CardTitle>
			<CardDescription>
				Odebírejte svá potvrzená sezení v Google Kalendáři nebo Kalendáři Apple.
				Aplikace kalendáře kontroluje změny přibližně jednou za hodinu.
			</CardDescription>
		</CardHeader>
		<CardContent>
			{!hasPaymentSettings && (
				<p className="text-muted-foreground text-sm">
					Nejprve uložte platební údaje a pak se sem vraťte vytvořit adresu
					odběru.
				</p>
			)}
			{hasPaymentSettings && feedUrl && <FeedUrl feedUrl={feedUrl} />}
			{hasPaymentSettings && !feedUrl && <GenerateButton />}
		</CardContent>
	</Card>
);
