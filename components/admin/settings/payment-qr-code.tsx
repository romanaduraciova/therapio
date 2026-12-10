'use client';

import { isValidIban } from '@/modules/settings/iban';
import { buildSpayd } from '@/modules/settings/spayd';
import { QRCodeSVG } from 'qrcode.react';

type PaymentQrCodeProps = {
	iban: string;
	amountCzk: number | null;
	recipientName: string;
	message?: string;
};

export const PaymentQrCode = ({
	iban,
	amountCzk,
	recipientName,
	message
}: PaymentQrCodeProps) => {
	if (!isValidIban(iban)) {
		return (
			<div className="text-muted-foreground flex aspect-square w-40 items-center justify-center border border-dashed p-4 text-center text-xs">
				Zadejte platný IBAN a zobrazí se QR kód
			</div>
		);
	}

	return (
		<div className="w-40 bg-white p-2">
			<QRCodeSVG
				value={buildSpayd({ iban, amountCzk, recipientName, message })}
				size={144}
				level="M"
				title="QR kód pro platbu"
				className="h-auto w-full"
			/>
		</div>
	);
};
