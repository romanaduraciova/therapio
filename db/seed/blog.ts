import type { SeedCategoryName } from './categories';

type SeedPost = {
	title: string;
	category: SeedCategoryName | null;
	publishedDaysAgo: number | null;
	content: string;
};

export const seedPosts: SeedPost[] = [
	{
		title: 'Co čekat od prvního terapeutického sezení',
		category: 'Základy terapie',
		publishedDaysAgo: 120,
		content: `Začít s terapií může být velký krok a je úplně normální být před prvním sezením trochu nervózní.

První setkání je hlavně o vzájemném seznámení. Zeptám se vás, co vás přivádí, co byste rádi změnili, a trochu i na váš životní příběh. Kolik toho budete chtít sdílet, je jen na vás.

Neexistují správné ani špatné odpovědi. Také se mě můžete zeptat na cokoli — na můj přístup, na to, jak sezení probíhají, nebo co se děje s informacemi, které mi svěříte.

Na konci si společně řekneme, zda vám spolupráce vyhovuje, a domluvíme se na dalším postupu.`
	},
	{
		title: 'Online, nebo osobně: Jaká forma sezení je pro vás vhodná?',
		category: 'Základy terapie',
		publishedDaysAgo: 105,
		content: `Obě formy mohou být stejně účinné. Nejlepší volba záleží na vaší situaci a preferencích.

Osobní sezení nabízejí vyhrazený prostor mimo každodenní život. Pro někoho je snazší otevřít se, když fyzicky odejde z domova.

Online sezení šetří čas na cestování a jsou skvělou volbou, pokud bydlíte daleko, máte nabitý program nebo se prostě cítíte lépe ve svém prostředí. Stačí vám klidná, soukromá místnost a stabilní připojení.

Mezi formami můžete kdykoli přecházet — při rezervaci si jednoduše vyberte tu, která vám zrovna vyhovuje.`
	},
	{
		title: 'Porozumět úzkosti: Když je starostí příliš',
		category: 'Úzkost',
		publishedDaysAgo: 95,
		content: `Každý si občas dělá starosti. Úzkost se stává problémem, když je dlouhodobá, těžko se dá ovládat a začíná omezovat váš každodenní život.

Mezi časté projevy patří neustále se točící myšlenky, potíže se spánkem, svalové napětí, podrážděnost a vyhýbání se situacím, které působí zahlcujícím dojmem.

Úzkost není slabost. Je to poplašný systém těla, který pracuje až příliš usilovně. Dobrou zprávou je, že na terapii dobře reaguje a mnoho lidí pozoruje výrazné zlepšení během několika měsíců.`
	},
	{
		title: 'Pět technik ukotvení pro chvíle úzkosti',
		category: 'Úzkost',
		publishedDaysAgo: 80,
		content: `Když úzkost prudce vzroste, techniky ukotvení vám mohou pomoci vrátit pozornost do přítomného okamžiku.

1. Metoda 5-4-3-2-1: pojmenujte pět věcí, které vidíte, čtyři, kterých se můžete dotknout, tři, které slyšíte, dvě, které cítíte čichem, a jednu, kterou cítíte na jazyku.
2. Čtvercové dýchání: čtyři vteřiny nádech, čtyři zadržení dechu, čtyři výdech, čtyři zadržení.
3. Studená voda: opláchněte si obličej nebo podržte v dlaních něco studeného.
4. Popište nahlas své okolí co nejpodrobněji.
5. Pevně zapřete chodidla do podlahy a vnímejte ten pocit.

Vyzkoušejte si je nejdřív v klidu, abyste po nich snáze sáhli, až je budete potřebovat.`
	},
	{
		title: 'Zdravá komunikace ve vztahu',
		category: 'Vztahy',
		publishedDaysAgo: 70,
		content: `Většina konfliktů není o samotném tématu, ale o pocitu, že nás druhý neslyší.

Zkuste mluvit za sebe: „Jsem přetížená, když se hromadí nádobí“ zní úplně jinak než „Nikdy mi nepomůžeš.“

Naslouchání je stejně důležité jako mluvení. Než odpovíte, zkuste shrnout, co partner řekl, a zeptejte se, zda jste mu porozuměli správně.

A nezapomeňte — dát si pauzu, když se diskuse vyhrotí, neznamená vzdát se. Domluvte se, kdy se k tématu vrátíte.`
	},
	{
		title: 'Jak si stanovit hranice bez pocitu viny',
		category: 'Vztahy',
		publishedDaysAgo: 60,
		content: `Hranice nejsou zdi. Jsou způsobem, jak druhým říct, co potřebujete, abyste se ve vztahu cítili dobře.

Pocit viny se často objeví ve chvíli, kdy si hranice začneme stanovovat, zvlášť pokud jsme zvyklí dávat ostatní na první místo. Ten pocit neznamená, že děláte něco špatně — znamená, že děláte něco nového.

Začněte zlehka. Odmítněte jednu prosbu, kterou byste jinak splnili jen z povinnosti, a sledujte, co se stane.`
	},
	{
		title: 'Drobné každodenní návyky, které podporují duševní zdraví',
		category: 'Péče o sebe',
		publishedDaysAgo: 50,
		content: `Péče o sebe nemusí být nic složitého. Největší rozdíl často dělají drobné, pravidelné návyky.

- Dopřejte si ráno trochu denního světla.
- Hýbejte se způsobem, který vás baví.
- Choďte spát a vstávejte v pravidelnou dobu.
- Strávte pár minut bez telefonu.
- Ozvěte se někomu, na kom vám záleží.

Vyberte si jeden návyk a týden ho zkoušejte, než přidáte další.`
	},
	{
		title: 'Proč je spánek důležitější, než si myslíte',
		category: 'Péče o sebe',
		publishedDaysAgo: 42,
		content: `Spánek a nálada spolu úzce souvisejí. Pár špatných nocí dokáže všechno ztížit — a stres zase zhoršuje spánek.

Prolomit tento kruh vám může pomoci pravidelný čas vstávání, omezení obrazovek před spaním a používání postele jen ke spánku.

Pokud potíže se spánkem trvají několik týdnů, stojí za to o nich mluvit na terapii nebo se svým lékařem.`
	},
	{
		title: 'Jak rozpoznat první příznaky vyhoření',
		category: 'Stres a vyhoření',
		publishedDaysAgo: 35,
		content: `Vyhoření se málokdy objeví přes noc. Obvykle narůstá pomalu, a proto se snadno přehlédne.

Mezi varovné signály patří neustálá únava, kterou odpočinek nespraví, rostoucí cynismus vůči práci, pocit, že jste méně výkonní, a stahování se od lidí, se kterými jste jinak rádi.

Pokud se v tom poznáváte, je to signál zpomalit — ne přidat.`
	},
	{
		title: 'Jak se zotavit po náročném období',
		category: 'Stres a vyhoření',
		publishedDaysAgo: 28,
		content: `Po náročném období potřebuje tělo i mysl čas, aby se vrátily do rovnováhy.

Naplánujte si skutečný odpočinek, ne jen pauzu od práce. Všímejte si, co vám opravdu dodává energii — pro někoho je to příroda, pro jiného čas s přáteli nebo tvořivý koníček.

Buďte na sebe trpěliví. Zotavení málokdy probíhá přímočaře a některé dny budou těžší než jiné.`
	},
	{
		title: 'Je terapie jen pro lidi v krizi?',
		category: 'Základy terapie',
		publishedDaysAgo: 20,
		content: `Vůbec ne. Mnoho lidí přichází na terapii, protože chtějí lépe porozumět sami sobě, zlepšit své vztahy nebo si ujasnit důležité rozhodnutí.

Terapie může být prostorem pro růst, nejen pro nápravu. S hledáním podpory nemusíte čekat, až se všechno rozpadne.`
	},
	{
		title: 'Sociální úzkost: První praktické kroky',
		category: 'Úzkost',
		publishedDaysAgo: 12,
		content: `Sociální úzkost nás často vede k tomu, že se vyhýbáme právě těm situacím, které by nám mohly pomoci získat sebedůvěru.

Začněte malými, zvládnutelnými kroky — zeptejte se na něco prodavače, zapojte se na pár minut do rozhovoru nebo pozdravte souseda.

Každý takový krok učí váš mozek, že je situace bezpečnější, než předpokládal.`
	},
	{
		title: 'Pár slov o všímavosti',
		category: null,
		publishedDaysAgo: 5,
		content: `Všímavost (mindfulness) jednoduše znamená věnovat pozornost přítomnému okamžiku, aniž byste ho hodnotili.

Nepotřebujete žádné speciální vybavení ani dlouhé meditace. I minuta soustředění na dech uprostřed rušného dne se počítá.`
	},
	{
		title: 'Jak zvládat změny a nejistotu',
		category: 'Stres a vyhoření',
		publishedDaysAgo: null,
		content: `Koncept: myšlenky o tom, jak si zachovat stabilitu, když se život mění rychleji, než bychom chtěli.

TODO: doplnit praktická cvičení.`
	},
	{
		title: 'Jak podpořit partnera s depresí',
		category: 'Vztahy',
		publishedDaysAgo: null,
		content: `Koncept: jak podpořit blízkého člověka a zároveň pečovat i o sebe.`
	}
];
