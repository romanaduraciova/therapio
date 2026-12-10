import { Button } from '@/components/ui/button';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow
} from '@/components/ui/table';
import { formatCzk } from '@/lib/format';
import { getActiveBookingTypes } from '@/server/bookings/queries';
import { Info } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Ceník' };

const PricingPage = async () => {
	const bookingTypes = await getActiveBookingTypes();

	return (
		<div className="flex max-w-3xl flex-col gap-6 py-8">
			<div className="flex flex-col gap-2">
				<h1 className="font-heading text-4xl font-bold">Ceník</h1>
			</div>

			<div className="border">
				<Table>
					<TableHeader className="bg-muted/50">
						<TableRow>
							<TableHead>Sezení</TableHead>
							<TableHead>Délka</TableHead>
							<TableHead className="text-right">Cena</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{bookingTypes.map(type => (
							<TableRow key={type.id}>
								<TableCell className="py-5 font-semibold">
									{type.name}
								</TableCell>
								<TableCell className="py-5">{type.durationMin} min</TableCell>
								<TableCell className="py-5 text-right font-semibold">
									{formatCzk(type.priceCzk)}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<p className="text-muted-foreground flex items-center gap-2">
				<Info className="size-4 shrink-0" />
				Platba probíhá bankovním převodem, platební údaje najdete u své
				rezervace.
			</p>

			<Button
				className="self-start"
				nativeButton={false}
				render={<Link href="/kontakt" />}
			>
				Kontaktujte mě
			</Button>
		</div>
	);
};

export default PricingPage;
