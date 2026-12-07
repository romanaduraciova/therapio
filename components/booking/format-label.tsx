import { formatLabels } from '@/components/booking/types';
import type { Format } from '@/db/schema/booking';
import { MapPin, Video } from 'lucide-react';
import Link from 'next/link';

import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';

type FormatLabelProps = {
	format: Format;
	videoUrl?: string | null;
};

export const FormatLabel = ({ format, videoUrl }: FormatLabelProps) => {
	if (format === 'online') {
		const label = (
			<span className="flex items-center gap-2">
				<Video className="text-muted-foreground size-4" />
				{formatLabels[format]}
			</span>
		);

		if (!videoUrl) {
			return label;
		}

		return (
			<Tooltip>
				<TooltipTrigger render={label} />
				<TooltipContent className="max-w-none">
					<Link
						href={videoUrl}
						target="_blank"
						className="whitespace-nowrap underline"
					>
						{videoUrl}
					</Link>
				</TooltipContent>
			</Tooltip>
		);
	}

	return (
		<span className="flex items-center gap-2">
			<MapPin className="text-muted-foreground size-4" />
			{formatLabels[format]}
		</span>
	);
};
