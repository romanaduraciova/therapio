import type { BookingActionErrorCode } from '@/modules/booking/schema';

export const bookingErrorMessage = (error: BookingActionErrorCode) => {
	switch (error) {
		case 'SLOT_UNAVAILABLE':
			return 'Tento termín už není volný, vyberte jiný';
		case 'SESSION_TYPE_NOT_FOUND':
			return 'Tento typ sezení už není dostupný';
		case 'BOOKING_NOT_FOUND':
			return 'Tato rezervace už neexistuje';
		case 'INVALID_STATUS':
			return 'Tuto rezervaci už nelze změnit';
		case 'CLIENT_NOT_FOUND':
			return 'Tento klient už neexistuje';
		case 'EMAIL_TAKEN':
			return 'Tento e-mail patří účtu, který není klientský';
		case 'TRY_AGAIN':
			return 'Rezervační systém je vytížený, zkuste to prosím znovu';
		default:
			return 'Něco se pokazilo, zkuste to prosím znovu';
	}
};
