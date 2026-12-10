'use client';

import { clientColumns } from '@/components/admin/clients/client-columns';
import { DataTable } from '@/components/table/data-table';
import type { AdminClients } from '@/server/clients/queries';
import { useRouter } from 'next/navigation';

type ClientsTableProps = {
	clients?: AdminClients;
	isLoading?: boolean;
};

export const ClientsTable = ({
	clients = [],
	isLoading = false
}: ClientsTableProps) => {
	const router = useRouter();

	return (
		<DataTable
			columns={clientColumns}
			data={clients}
			isLoading={isLoading}
			empty="Zatím žádní klienti"
			searchLabel="Hledat klienty"
			onRowClick={client => router.push(`/admin/klienti/${client.id}`)}
		/>
	);
};
