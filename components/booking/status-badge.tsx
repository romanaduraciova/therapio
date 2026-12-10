import { Badge } from '@/components/ui/badge';
import type { BookingStatus } from '@/modules/booking/status';
import type { ComponentProps } from 'react';

export const statusBadges: Record<
	BookingStatus,
	{ label: string; variant: ComponentProps<typeof Badge>['variant'] }
> = {
	pending: { label: 'Čeká na potvrzení', variant: 'outline' },
	confirmed: { label: 'Potvrzeno', variant: 'default' },
	completed: { label: 'Proběhlo', variant: 'secondary' },
	cancelled: { label: 'Zrušeno', variant: 'destructive' }
};

export const StatusBadge = ({ status }: { status: BookingStatus }) => (
	<Badge variant={statusBadges[status].variant}>
		{statusBadges[status].label}
	</Badge>
);
