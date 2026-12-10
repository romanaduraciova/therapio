import { BookingsTable } from '@/components/admin/bookings/bookings-table';
import { NewBookingDialog } from '@/components/admin/bookings/new-booking-dialog';
import { Button } from '@/components/ui/button';
import {
	getActiveBookingTypes,
	getAdminBookings
} from '@/server/bookings/queries';
import { getClients } from '@/server/clients/queries';
import { Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Rezervace' };

const Bookings = async () => (
	<BookingsTable bookings={await getAdminBookings()} />
);

const NewBooking = async () => {
	const [clients, bookingTypes] = await Promise.all([
		getClients(),
		getActiveBookingTypes()
	]);

	return <NewBookingDialog clients={clients} bookingTypes={bookingTypes} />;
};

const AdminBookingsPage = () => (
	<div className="flex h-[calc(100dvh-8rem-1px)] min-h-96 flex-col gap-6">
		<div className="flex shrink-0 flex-row items-center justify-between">
			<h1 className="font-heading text-4xl font-bold">Rezervace</h1>
			<Suspense
				fallback={
					<Button disabled>
						<Plus />
						Nová rezervace
					</Button>
				}
			>
				<NewBooking />
			</Suspense>
		</div>
		<div className="min-h-0 flex-1">
			<Suspense fallback={<BookingsTable isLoading />}>
				<Bookings />
			</Suspense>
		</div>
	</div>
);

export default AdminBookingsPage;
