import { BookingForm } from '@/components/booking/booking-form';
import { getActiveBookingTypes } from '@/server/bookings/queries';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Rezervovat sezení' };

const BookPage = async () => {
	const bookingTypes = await getActiveBookingTypes();

	return (
		<div className="flex flex-col gap-8 py-8">
			<h1 className="font-heading text-4xl font-bold">Rezervovat sezení</h1>
			{bookingTypes.length === 0 ? (
				<p className="text-muted-foreground border border-dashed px-4 py-12 text-center">
					Terapeutka momentálně nepřijímá nové rezervace. Zkuste to prosím
					později.
				</p>
			) : (
				<BookingForm bookingTypes={bookingTypes} />
			)}
		</div>
	);
};

export default BookPage;
