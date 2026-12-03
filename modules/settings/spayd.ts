import { normalizeIban } from '@/modules/settings/iban';

type SpaydInput = {
	iban: string;
	amountCzk?: number | null;
	variableSymbol?: string | null;
	recipientName?: string | null;
	message?: string | null;
};

const sanitize = (value: string, maxLength: number) => {
	const characters = value
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^\x20-\x7E]/g, '')
		.toUpperCase()
		.trim()
		.split('')
		.map(character => (character === '*' ? '%2A' : character));

	let result = '';
	for (const character of characters) {
		if (result.length + character.length > maxLength) {
			break;
		}
		result += character;
	}

	return result.trim();
};

export const buildSpayd = ({
	iban,
	amountCzk,
	variableSymbol,
	recipientName,
	message
}: SpaydInput) => {
	const fields = ['SPD', '1.0', `ACC:${normalizeIban(iban)}`];

	if (typeof amountCzk === 'number') {
		fields.push(`AM:${amountCzk.toFixed(2)}`, 'CC:CZK');
	}

	if (variableSymbol && /^\d{1,10}$/.test(variableSymbol)) {
		fields.push(`X-VS:${variableSymbol}`);
	}

	const name = recipientName ? sanitize(recipientName, 35) : '';
	if (name) {
		fields.push(`RN:${name}`);
	}

	const note = message ? sanitize(message, 60) : '';
	if (note) {
		fields.push(`MSG:${note}`);
	}

	return fields.join('*');
};
