import { PaymentQrCode } from '@/components/admin/settings/payment-qr-code';
import { CancelBookingButton } from '@/components/booking/cancel-booking-button';
import { formatLabels } from '@/components/booking/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { type Status } from '@/db/schema/booking';
import { formatDate, formatDateTime } from '@/lib/datetime';
import { formatCzk } from '@/lib/format';
import { CLIENT_CANCEL_DEADLINE_HOURS } from '@/modules/booking/constants';
import { formatIban } from '@/modules/settings/iban';
import { getMyBookings } from '@/server/bookings/queries';
import { getPaymentSettings } from '@/server/settings/queries';
import { MapPinIcon, PlusIcon, VideoIcon } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Moje rezervace' };

const statusBadges: Record<Status, { label: string; className: string }> = {
	pending: { label: 'Čeká na potvrzení', className: 'text-warning' },
	confirmed: { label: 'Potvrzeno', className: 'text-success' },
	completed: { label: 'Proběhlo', className: 'text-primary' },
	cancelled: { label: 'Zrušeno', className: 'text-destructive' }
};

const BookingList = async ({
	searchParams
}: Pick<PageProps<'/moje-rezervace'>, 'searchParams'>) => {
	const { obdobi } = await searchParams;
	const showPast = obdobi === 'minule';
	const [myBookings, payment] = await Promise.all([
		getMyBookings(),
		getPaymentSettings()
	]);
	const bookings = myBookings ?? [];

	const now = Date.now();
	const isUpcoming = (booking: (typeof bookings)[number]) =>
		booking.startsAt.getTime() > now &&
		(booking.status === 'pending' || booking.status === 'confirmed');

	const shown = showPast
		? bookings.filter(booking => !isUpcoming(booking))
		: bookings.filter(isUpcoming).toReversed();

	return (
		<>
			<nav aria-label="Období rezervací" className="flex flex-wrap gap-2">
				<Button
					size="sm"
					variant={showPast ? 'outline' : 'default'}
					nativeButton={false}
					render={<Link href="/moje-rezervace" />}
				>
					Nadcházející
				</Button>
				<Button
					size="sm"
					variant={showPast ? 'default' : 'outline'}
					nativeButton={false}
					render={<Link href="/moje-rezervace?obdobi=minule" />}
				>
					Minulé
				</Button>
			</nav>

			{shown.length === 0 ? (
				<p className="text-muted-foreground border border-dashed px-4 py-12 text-center">
					{showPast
						? 'Nemáte žádné minulé rezervace.'
						: 'Nemáte žádné nadcházející rezervace.'}
				</p>
			) : (
				<ul className="flex flex-col gap-4">
					{shown.map(booking => {
						const durationMin = Math.round(
							(booking.endsAt.getTime() - booking.startsAt.getTime()) / 60_000
						);
						const status = statusBadges[booking.status];
						const FormatIcon =
							booking.format === 'online' ? VideoIcon : MapPinIcon;

						return (
							<li
								key={booking.id}
								className="bg-card flex flex-col gap-4 border p-6"
							>
								<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
									<div className="flex flex-col gap-2">
										<h2 className="text-lg font-bold">
											{formatDateTime(booking.startsAt)}
										</h2>
										<p className="text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
											<span>
												{booking.bookingType.name} · {durationMin} min
											</span>
											<span className="text-foreground flex items-center gap-1.5">
												<FormatIcon className="size-4" />
												{formatLabels[booking.format]}
											</span>
										</p>
									</div>
									<div className="flex flex-wrap items-center gap-6">
										<Badge className={status.className}>{status.label}</Badge>
										<p className="text-lg font-bold">
											{formatCzk(booking.priceCzk)}
										</p>
										{!showPast && (
											<CancelBookingButton
												bookingId={booking.id}
												canCancel={
													booking.startsAt.getTime() - now >
													CLIENT_CANCEL_DEADLINE_HOURS * 3_600_000
												}
											/>
										)}
									</div>
								</div>

								{!showPast &&
									booking.status === 'confirmed' &&
									booking.videoUrl && (
										<Button
											variant="outline"
											size="sm"
											className="self-start"
											nativeButton={false}
											render={<Link href={booking.videoUrl} target="_blank" />}
										>
											<VideoIcon data-icon="inline-start" />
											Připojit se k videohovoru
										</Button>
									)}

								{!showPast && payment && booking.priceCzk > 0 && (
									<details className="border-t pt-4">
										<summary className="cursor-pointer text-sm font-semibold">
											Platební údaje
										</summary>
										<div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-start sm:justify-between">
											<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
												<dt className="text-muted-foreground">Majitel účtu</dt>
												<dd>{payment.accountHolder}</dd>
												<dt className="text-muted-foreground">Banka</dt>
												<dd>{payment.bankName}</dd>
												<dt className="text-muted-foreground">IBAN</dt>
												<dd className="font-mono">
													{formatIban(payment.iban)}
												</dd>
												<dt className="text-muted-foreground">Částka</dt>
												<dd>{formatCzk(booking.priceCzk)}</dd>
											</dl>
											<PaymentQrCode
												iban={payment.iban}
												amountCzk={booking.priceCzk}
												recipientName={payment.accountHolder}
												message={`${booking.bookingType.name} ${formatDate(booking.startsAt)}`}
											/>
										</div>
									</details>
								)}
							</li>
						);
					})}
				</ul>
			)}
		</>
	);
};

const BookingsPage = ({ searchParams }: PageProps<'/moje-rezervace'>) => (
	<div className="flex flex-col gap-6 py-8">
		<div className="flex flex-wrap items-center justify-between gap-4">
			<h1 className="font-heading text-4xl font-bold">Moje rezervace</h1>
			<Button nativeButton={false} render={<Link href="/rezervace" />}>
				<PlusIcon />
				Nová rezervace
			</Button>
		</div>
		<Suspense
			fallback={
				<>
					<Skeleton className="h-9 w-48" />
					<div className="flex flex-col gap-4">
						<Skeleton className="h-28" />
						<Skeleton className="h-28" />
						<Skeleton className="h-28" />
					</div>
				</>
			}
		>
			<BookingList searchParams={searchParams} />
		</Suspense>
	</div>
);

export default BookingsPage;
