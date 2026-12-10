import { BlobShape } from '@/components/blob-shape';

const courses = [
	{
		year: 2023,
		name: 'Kognitivně behaviorální terapie – pokročilý výcvik',
		institution: 'Česká společnost pro KBT'
	},
	{
		year: 2021,
		name: 'Emočně zaměřená terapie pro páry',
		institution: 'ICEEFT Praha'
	},
	{
		year: 2019,
		name: 'Psychoterapeutický výcvik (5 let)',
		institution: 'Institut systemické zkušenosti'
	},
	{
		year: 2014,
		name: 'Magisterské studium psychologie',
		institution: 'Masarykova univerzita, Brno'
	}
];

export const AboutSection = () => (
	<section className="bg-muted relative isolate grid gap-10 px-8 py-12 md:grid-cols-2 md:rounded-none md:bg-transparent md:p-24 lg:gap-16">
		<BlobShape className="text-muted left-1/2 hidden -translate-x-1/2 md:block md:w-[calc(100%+2rem)] xl:w-[calc(100%+8rem)] 2xl:w-[calc(100%+20rem)]" />
		<div className="flex flex-col gap-4">
			<h2 className="font-heading text-2xl font-bold md:text-3xl">O mně</h2>
			<p className="text-foreground/80">
				Jsem Mgr. Jana Nováková, psychoterapeutka s více než desetiletou praxí v
				práci s jednotlivci a páry.
			</p>
			<p className="text-foreground/80">
				Mým cílem je nabídnout bezpečný a klidný prostor, kde můžete zpomalit,
				porozumět tomu, čím procházíte, a najít vlastní cestu dál. Věnuji se
				úzkostem, vyhoření, potížím ve vztazích a životním změnám. Kombinuji
				systemický přístup s praktickými nástroji kognitivně behaviorální
				terapie (KBT).
			</p>
		</div>
		<div className="flex flex-col gap-6">
			<h2 className="font-heading text-2xl font-bold md:text-3xl">
				Vzdělání a kurzy
			</h2>
			<ol className="border-foreground/20 flex flex-col gap-6 border-l">
				{courses.map(course => (
					<li key={course.name} className="relative pl-5">
						<span className="bg-primary absolute top-0.5 -left-1.5 size-3 rounded-full" />
						<p className="text-foreground/70 text-sm font-semibold">
							{course.year}
						</p>
						<p className="font-semibold">{course.name}</p>
						<p className="text-foreground/70 text-sm">{course.institution}</p>
					</li>
				))}
			</ol>
		</div>
	</section>
);
