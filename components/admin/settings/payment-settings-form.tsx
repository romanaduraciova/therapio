'use client';

import { PaymentQrCode } from '@/components/admin/settings/payment-qr-code';
import { FormField } from '@/components/form-field';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { formatCzk } from '@/lib/format';
import { formatIban } from '@/modules/settings/iban';
import {
	type PaymentSettingsFormInput,
	type PaymentSettingsInput,
	paymentSettingsSchema
} from '@/modules/settings/schema';
import { savePaymentSettingsAction } from '@/server/settings/actions';
import type { PaymentSettings } from '@/server/settings/queries';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy } from 'lucide-react';
import { FormProvider, useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

type PaymentSettingsFormProps = {
	settings: PaymentSettings;
	sampleAmountCzk: number | null;
};

type PreviewRowProps = {
	label: string;
	value: string;
	placeholder: string;
};

const PreviewRow = ({ label, value, placeholder }: PreviewRowProps) => (
	<div className="flex items-start justify-between gap-6 border-b py-3">
		<dt className="text-muted-foreground shrink-0">{label}</dt>
		<dd className="text-right font-medium break-words">
			{value.length > 0 ? (
				value
			) : (
				<span className="text-muted-foreground">{placeholder}</span>
			)}
		</dd>
	</div>
);

export const PaymentSettingsForm = ({
	settings,
	sampleAmountCzk
}: PaymentSettingsFormProps) => {
	const form = useForm<PaymentSettingsFormInput, unknown, PaymentSettingsInput>(
		{
			resolver: zodResolver(paymentSettingsSchema),
			mode: 'onTouched',
			defaultValues: {
				accountHolder: settings?.accountHolder ?? '',
				bankName: settings?.bankName ?? '',
				iban: settings ? formatIban(settings.iban) : ''
			}
		}
	);
	const { errors, isSubmitting } = form.formState;
	const [accountHolder, bankName, iban] = useWatch({
		control: form.control,
		name: ['accountHolder', 'bankName', 'iban']
	});

	const onSubmit = async (values: PaymentSettingsInput) => {
		const result = await savePaymentSettingsAction(values);

		if (!result.ok) {
			toast.error('Could not save the payment details. Please try again.');
			return;
		}

		form.reset({ ...values, iban: formatIban(values.iban) });
		toast.success('Payment details saved');
	};

	return (
		<div className="grid items-start gap-8 lg:grid-cols-2">
			<section
				className="flex flex-col gap-3"
				aria-labelledby="payment-details"
			>
				<h2 id="payment-details" className="font-heading text-2xl font-bold">
					Payment details
				</h2>
				<Card>
					<CardContent>
						<FormProvider {...form}>
							<form
								noValidate
								onSubmit={form.handleSubmit(onSubmit)}
								className="flex flex-col gap-6"
							>
								<FormField name="accountHolder" label="Account holder">
									<Input
										id="accountHolder"
										autoComplete="name"
										aria-invalid={!!errors.accountHolder}
										{...form.register('accountHolder')}
									/>
								</FormField>
								<FormField name="bankName" label="Bank name">
									<Input
										id="bankName"
										autoComplete="off"
										aria-invalid={!!errors.bankName}
										{...form.register('bankName')}
									/>
								</FormField>
								<FormField name="iban" label="IBAN">
									<Input
										id="iban"
										autoComplete="off"
										spellCheck={false}
										placeholder="CZ00 0000 0000 0000 0000 0000"
										aria-invalid={!!errors.iban}
										{...form.register('iban')}
									/>
								</FormField>
								<Button
									type="submit"
									size="sm"
									className="self-start"
									disabled={isSubmitting}
								>
									{isSubmitting && <Spinner />}
									Save
								</Button>
							</form>
						</FormProvider>
					</CardContent>
				</Card>
			</section>
			<section className="flex flex-col gap-3" aria-labelledby="client-preview">
				<h2 id="client-preview" className="font-heading text-2xl font-bold">
					Client preview
				</h2>
				<Card>
					<CardHeader>
						<CardTitle>Payment by bank transfer</CardTitle>
					</CardHeader>
					<CardContent className="flex flex-col gap-6 sm:flex-row sm:items-start">
						<dl className="min-w-0 flex-1">
							<PreviewRow
								label="Recipient"
								value={accountHolder.trim()}
								placeholder="[Account holder]"
							/>
							<PreviewRow
								label="Bank"
								value={bankName.trim()}
								placeholder="[Bank name]"
							/>
							<PreviewRow
								label="IBAN"
								value={formatIban(iban)}
								placeholder="[IBAN]"
							/>
							<PreviewRow
								label="Amount"
								value={
									sampleAmountCzk === null ? '' : formatCzk(sampleAmountCzk)
								}
								placeholder="[Amount]"
							/>
							<PreviewRow
								label="Variable symbol"
								value=""
								placeholder="[Variable symbol]"
							/>
						</dl>
						<div className="flex shrink-0 flex-col items-center gap-3">
							<PaymentQrCode
								iban={iban}
								amountCzk={sampleAmountCzk}
								recipientName={accountHolder}
							/>
							<Button type="button" variant="outline" size="sm" disabled>
								<Copy data-icon="inline-start" />
								Copy IBAN
							</Button>
						</div>
					</CardContent>
				</Card>
			</section>
		</div>
	);
};
