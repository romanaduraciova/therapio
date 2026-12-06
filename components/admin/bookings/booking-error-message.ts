import type { BookingActionErrorCode } from '@/modules/booking/schema';

export const bookingErrorMessage = (error: BookingActionErrorCode) => {
	switch (error) {
		case 'SLOT_UNAVAILABLE':
			return 'This time is no longer available, choose another one';
		case 'SESSION_TYPE_NOT_FOUND':
			return 'This session type is no longer available';
		case 'BOOKING_NOT_FOUND':
			return 'This booking no longer exists';
		case 'INVALID_STATUS':
			return 'This booking can no longer be changed';
		case 'CLIENT_NOT_FOUND':
			return 'This client no longer exists';
		case 'EMAIL_TAKEN':
			return 'This e-mail belongs to an account that is not a client';
		case 'TRY_AGAIN':
			return 'The booking system is busy, please try again';
		default:
			return 'Something went wrong, please try again';
	}
};
