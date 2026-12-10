'use client';

import { sessionTypeColumns } from '@/components/admin/settings/session-type-columns';
import { DataTable } from '@/components/table/data-table';
import type { AdminBookingTypes } from '@/server/settings/queries';

type SessionTypesTableProps = {
	bookingTypes?: AdminBookingTypes;
	isLoading?: boolean;
};

export const SessionTypesTable = ({
	bookingTypes = [],
	isLoading = false
}: SessionTypesTableProps) => (
	<DataTable
		columns={sessionTypeColumns}
		data={bookingTypes}
		isLoading={isLoading}
		empty="Zatím žádné typy sezení"
		searchLabel="Hledat typy sezení"
	/>
);
