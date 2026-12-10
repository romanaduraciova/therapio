import { BlobShape } from '@/components/blob-shape';
import { Button } from '@/components/ui/button';
import { HeartHandshake, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import { Badge } from '../ui/badge';

export const HeroSection = () => (
	<section className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-12 md:py-8">
		<div className="md:gap- flex flex-col gap-6">
			<h1 className="font-heading text-5xl leading-none font-bold tracking-tight sm:text-6xl lg:text-7xl">
				Terapie, která vám dává prostor
			</h1>

			<Badge variant="outline" className="mb-4">
				<MapPin className="mr-2 size-4" />
				Botanická 247, Brno
			</Badge>

			<div className="flex flex-wrap gap-3">
				<Button
					size="lg"
					nativeButton={false}
					render={<Link href="/kontakt" />}
				>
					<HeartHandshake className="mr-2 size-4" />
					Kontaktujte mě
				</Button>
				<Button
					variant="outline"
					size="lg"
					nativeButton={false}
					render={<Link href="/cenik" />}
				>
					Ceník
				</Button>
			</div>
		</div>
		<div className="relative isolate hidden aspect-square w-full items-center justify-center p-14 md:flex">
			<BlobShape className="text-muted" />
			<Image
				src="/meditation.svg"
				alt="Člověk meditující v klidné pozici"
				width={959}
				height={703}
				preload
				className="h-auto w-full"
			/>
		</div>
	</section>
);
