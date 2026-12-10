import { ClientsTable } from '@/components/admin/clients/clients-table';
import { getClients } from '@/server/clients/queries';
import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = { title: 'Klienti' };

const Clients = async () => <ClientsTable clients={await getClients()} />;

const AdminClientsPage = () => (
	<div className="flex h-[calc(100dvh-8rem-1px)] min-h-96 flex-col gap-6">
		<div className="flex shrink-0 flex-row justify-between">
			<h1 className="font-heading text-4xl font-bold">Klienti</h1>
		</div>
		<div className="min-h-0 flex-1">
			<Suspense fallback={<ClientsTable isLoading />}>
				<Clients />
			</Suspense>
		</div>
	</div>
);

export default AdminClientsPage;
