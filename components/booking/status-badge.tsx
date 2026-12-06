import { Badge } from '@/components/ui/badge';
import type { BookingStatus } from '@/modules/booking/status';
import type { ComponentProps } from 'react';

export const statusBadges: Record<
	BookingStatus,
	{ label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
	pending: { label: 'Pending confirmation', variant: 'outline' },
	confirmed: { label: 'Confirmed', variant: 'default' },
	completed: { label: 'Completed', variant: 'secondary' },
	cancelled: { label: 'Cancelled', variant: 'destructive' }
};

export const StatusBadge = ({ status }: { status: BookingStatus }) => (
	<Badge variant={statusBadges[status].variant}>
		{statusBadges[status].label}
	</Badge>
);
