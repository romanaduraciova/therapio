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
						? 'Save your payment details first'
						: 'Could not create the feed URL, please try again'
				);
				return;
			}

			toast.success('New feed URL created');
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
						<RefreshCw /> Regenerate URL
					</Button>
				}
			/>
			<AlertDialogPortal>
				<AlertDialogOverlay forceRender />
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Regenerate feed URL?</AlertDialogTitle>
						<AlertDialogDescription>
							The current URL stops working immediately. Calendars subscribed to
							it will stop updating until you subscribe again with the new URL.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel size="sm" disabled={isPending}>
							Cancel
						</AlertDialogCancel>
						<AlertDialogAction
							size="sm"
							variant="destructive"
							disabled={isPending}
							onClick={regenerate}
						>
							{isPending && <Spinner />}
							Regenerate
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
			Create feed URL
		</Button>
	);
};

const FeedUrl = ({ feedUrl }: { feedUrl: string }) => {
	const onCopy = async () => {
		await navigator.clipboard.writeText(feedUrl);
		toast.success('Feed URL copied');
	};

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col gap-2 sm:flex-row">
				<Input
					readOnly
					value={feedUrl}
					aria-label="Calendar feed URL"
					className="font-mono text-xs"
					onFocus={event => event.currentTarget.select()}
				/>
				<Button variant="outline" size="sm" onClick={onCopy}>
					<Copy /> Copy
				</Button>
			</div>

			<p className="text-muted-foreground text-sm">
				Google Calendar: Other calendars → + → From URL, then paste the URL.
				Keep it private, anyone with the URL can see your sessions.
			</p>

			<div className="flex flex-wrap gap-2">
				<a
					href={feedUrl.replace(/^https?:/, 'webcal:')}
					className={buttonVariants({ size: 'sm' })}
				>
					<CalendarPlus /> Subscribe in Apple Calendar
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
			<CardTitle>Calendar feed</CardTitle>
			<CardDescription>
				Subscribe to your confirmed sessions in Google or Apple Calendar. The
				calendar app checks for changes about once an hour.
			</CardDescription>
		</CardHeader>
		<CardContent>
			{!hasPaymentSettings && (
				<p className="text-muted-foreground text-sm">
					Save your payment details first, then come back to create the feed
					URL.
				</p>
			)}
			{hasPaymentSettings && feedUrl && <FeedUrl feedUrl={feedUrl} />}
			{hasPaymentSettings && !feedUrl && <GenerateButton />}
		</CardContent>
	</Card>
);
