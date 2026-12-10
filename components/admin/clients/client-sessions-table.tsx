'use client';

import { clientSessionColumns } from '@/components/admin/clients/client-session-columns';
import { DataTable } from '@/components/table/data-table';
import type { ClientDetails } from '@/server/clients/queries';

type ClientSessionsTableProps = {
	bookings: ClientDetails['bookings'];
};

export const ClientSessionsTable = ({ bookings }: ClientSessionsTableProps) => (
	<DataTable
		columns={clientSessionColumns}
		data={bookings}
		isLoading={false}
		empty="Zatím žádná sezení"
		searchLabel="Hledat sezení"
	/>
);
