import { BookingTypeDialog } from '@/components/admin/settings/booking-type-dialog';
import { CalendarFeedCard } from '@/components/admin/settings/calendar-feed-card';
import { PaymentSettingsForm } from '@/components/admin/settings/payment-settings-form';
import { SessionTypesTable } from '@/components/admin/settings/session-types-table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
	getAllBookingTypes,
	getCalendarFeedSettings,
	getPaymentSettings
} from '@/server/settings/queries';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Settings' };

const SessionTypes = async () => (
	<SessionTypesTable bookingTypes={await getAllBookingTypes()} />
);

const PaymentDetails = async () => {
	const [settings, bookingTypes] = await Promise.all([
		getPaymentSettings(),
		getAllBookingTypes()
	]);
	const sampleType = bookingTypes.find(
		type => type.active && type.priceCzk > 0
	);

	return (
		<PaymentSettingsForm
			settings={settings}
			sampleAmountCzk={sampleType?.priceCzk ?? null}
		/>
	);
};

const CalendarFeed = async () => {
	const { token, hasPaymentSettings } = await getCalendarFeedSettings();
	const feedUrl = token
		? new URL(`/api/calendar/${token}`, process.env.BETTER_AUTH_URL).toString()
		: null;

	return (
		<CalendarFeedCard
			feedUrl={feedUrl}
			hasPaymentSettings={hasPaymentSettings}
		/>
	);
};

const AdminSettingsPage = () => (
	<ScrollArea className="ml-[calc(50%-50vw)] flex h-[calc(100dvh-8rem-1px)] min-h-96 w-screen flex-col **:data-[slot=scroll-area-content]:h-full **:data-[slot=scroll-area-content]:min-w-0! has-data-payment:**:data-[slot=scroll-area-content]:h-auto">
		<div className="mx-auto flex h-full max-w-6xl flex-col px-4">
			<Tabs
				defaultValue="session-types"
				className="min-h-0 flex-1 flex-col gap-6"
			>
				<div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
					<h1 className="font-heading text-4xl font-bold">Settings</h1>
					<TabsList>
						<TabsTrigger value="session-types">Session types</TabsTrigger>
						<TabsTrigger value="payment-details">Payment details</TabsTrigger>
						<TabsTrigger value="calendar">Calendar</TabsTrigger>
					</TabsList>
				</div>
				<TabsContent
					value="session-types"
					className="flex min-h-0 flex-col gap-4"
				>
					<div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
						<h2 className="font-heading text-2xl font-bold">Session types</h2>
						<BookingTypeDialog />
					</div>
					<div className="min-h-0 flex-1">
						<Suspense fallback={<SessionTypesTable isLoading />}>
							<SessionTypes />
						</Suspense>
					</div>
				</TabsContent>
				<TabsContent value="payment-details" data-payment className="pb-1">
					<Suspense
						fallback={
							<div className="grid gap-8 lg:grid-cols-2">
								<Skeleton className="h-96 w-full" />
								<Skeleton className="h-96 w-full" />
							</div>
						}
					>
						<PaymentDetails />
					</Suspense>
				</TabsContent>
				<TabsContent value="calendar" className="max-w-2xl pb-1">
					<Suspense fallback={<Skeleton className="h-56 w-full" />}>
						<CalendarFeed />
					</Suspense>
				</TabsContent>
			</Tabs>
		</div>
	</ScrollArea>
);

export default AdminSettingsPage;
