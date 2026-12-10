import { createBookingSchema } from '@/modules/booking/schema';
import type { getActiveBookingTypes } from '@/server/bookings/queries';
import { z } from 'zod';

export type BookingTypeOption = Awaited<
	ReturnType<typeof getActiveBookingTypes>
>[number];

export const bookingFormSchema = createBookingSchema.extend({
	typeId: z.uuid('Vyberte typ sezení'),
	startsAt: z.date('Vyberte datum a čas')
});
export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const formatLabels: Record<BookingFormValues['format'], string> = {
	in_person: 'Osobně',
	online: 'Online'
};
