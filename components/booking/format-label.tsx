import { formatLabels } from '@/components/booking/types';
import type { Format } from '@/db/schema/booking';
import { MapPin, Video } from 'lucide-react';

export const FormatLabel = ({ format }: { format: Format }) => (
	<span className="flex items-center gap-2">
		{format === 'online' ? (
			<Video className="text-muted-foreground size-4" />
		) : (
			<MapPin className="text-muted-foreground size-4" />
		)}
		{formatLabels[format]}
	</span>
);
