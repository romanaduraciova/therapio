export const normalizeIban = (value: string) =>
	value.replace(/\s+/g, '').toUpperCase();

export const formatIban = (value: string) =>
	normalizeIban(value).replace(/(.{4})(?=.)/g, '$1 ');

export const isValidIban = (value: string) => {
	const iban = normalizeIban(value);

	if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(iban)) {
		return false;
	}

	const rearranged = iban.slice(4) + iban.slice(0, 4);
	const digits = rearranged.replace(/[A-Z]/g, letter =>
		String(letter.charCodeAt(0) - 55)
	);

	let remainder = 0;
	for (const digit of digits) {
		remainder = (remainder * 10 + Number(digit)) % 97;
	}

	return remainder === 1;
};
