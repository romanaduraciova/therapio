import {
	electronicFormatIBAN,
	friendlyFormatIBAN,
	isValidIBAN
} from 'ibantools';

export const normalizeIban = (value: string) =>
	electronicFormatIBAN(value) ?? '';

export const formatIban = (value: string) =>
	friendlyFormatIBAN(normalizeIban(value)) ?? '';

export const isValidIban = (value: string) => isValidIBAN(normalizeIban(value));
