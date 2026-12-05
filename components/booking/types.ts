import { createBookingSchema } from '@/modules/booking/schema';
import type { getActiveBookingTypes } from '@/server/bookings/queries';
import { z } from 'zod';

export type BookingTypeOption = Awaited<
	ReturnType<typeof getActiveBookingTypes>
>[number];

export const bookingFormSchema = createBookingSchema.extend({
	typeId: z.uuid('Choose a session type'),
	startsAt: z.date('Choose a date and time')
});
export type BookingFormValues = z.infer<typeof bookingFormSchema>;

export const formatLabels: Record<BookingFormValues['format'], string> = {
	in_person: 'In person',
	online: 'Online'
};
