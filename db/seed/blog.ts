import type { SeedCategoryName } from './categories';

type SeedPost = {
	title: string;
	category: SeedCategoryName | null;
	publishedDaysAgo: number | null;
	content: string;
};

export const seedPosts: SeedPost[] = [
	{
		title: 'What to Expect From Your First Therapy Session',
		category: 'Therapy Basics',
		publishedDaysAgo: 120,
		content: `Starting therapy can feel like a big step, and it is **completely normal** to feel a little nervous before the first session.

## Getting to know each other

The first meeting is mostly about getting to know each other. I will ask:

- what brings you in,
- what you hope to change,
- and a bit about your background.

You decide how much you want to share.

## Your questions matter too

There are *no right or wrong answers*. You can also ask me anything — about my approach, how sessions work or what happens with the information you share.

> Therapy works best when it feels like a collaboration, not an interview.

## Next steps

At the end, we will talk about whether it feels like a good fit and agree on next steps together.`
	},
	{
		title: 'Online vs. In-Person Sessions: Which Is Right for You?',
		category: 'Therapy Basics',
		publishedDaysAgo: 105,
		content: `Both formats can be **equally effective**. The best choice depends on your situation and preferences.

| | In-person | Online |
|---|---|---|
| Travel time | Yes | None |
| Dedicated space | My office | Your own room |
| Flexibility | Fixed location | Anywhere with a stable connection |

## In-person sessions

In-person sessions offer a dedicated space away from everyday life. Some people find it easier to open up when they physically leave home.

## Online sessions

Online sessions save travel time and are a great option if you live far away, have a busy schedule or simply feel more comfortable in your own environment. All you need is:

- a quiet, private room,
- headphones,
- a stable internet connection.

You can switch between formats at any time — just pick the one that suits you when [booking](/book).`
	},
	{
		title: 'Understanding Anxiety: When Worry Becomes Too Much',
		category: 'Anxiety',
		publishedDaysAgo: 95,
		content: `Everyone worries sometimes. Anxiety becomes a problem when it is **persistent**, **hard to control** and starts *limiting your daily life*.

## Common signs

- Racing thoughts
- Trouble sleeping
- Muscle tension
- Irritability
- Avoiding situations that feel overwhelming

## It is not a weakness

> Anxiety is the body's alarm system working a little too hard.

The good news is that it responds well to therapy, and many people notice meaningful improvement within a few months.`
	},
	{
		title: 'Five Grounding Techniques for Anxious Moments',
		category: 'Anxiety',
		publishedDaysAgo: 80,
		content: `When anxiety spikes, grounding techniques can help bring your attention back to **the present moment**.

1. **The 5-4-3-2-1 method:** name five things you see, four you can touch, three you hear, two you smell and one you taste.
2. **Box breathing:** inhale for four seconds, hold for four, exhale for four, hold for four.
3. **Cold water:** splash your face or hold something cold in your hands.
4. **Describe your surroundings** out loud in as much detail as possible.
5. **Press your feet** firmly into the floor and notice the sensation.

### A tip

Try them when you are calm first, so they are easier to reach for when you need them.`
	},
	{
		title: 'Healthy Communication in Relationships',
		category: 'Relationships',
		publishedDaysAgo: 70,
		content: `Most conflicts are not about the topic itself, but about **feeling unheard**.

## Speak from your own perspective

> "I feel overwhelmed when the dishes pile up."

lands very differently than

> ~~"You never help."~~

## Listen before you respond

Listening is just as important as speaking. Before responding, try summarising what your partner said and ask whether you understood correctly.

## Take a break when needed

Taking a break when a discussion gets heated is *not giving up*. Agree on a time to come back to it.`
	},
	{
		title: 'Setting Boundaries Without Feeling Guilty',
		category: 'Relationships',
		publishedDaysAgo: 60,
		content: `Boundaries are **not walls**. They are a way of telling others what you need in order to stay well in the relationship.

## About the guilt

Guilt often shows up when we start setting boundaries, especially if we are used to putting others first.

> That guilt does not mean you are doing something wrong — it means you are doing something *new*.

## Start small

Say no to **one** request you would normally accept out of obligation, and notice what happens.`
	},
	{
		title: 'Small Daily Habits That Support Mental Health',
		category: 'Self-care',
		publishedDaysAgo: 50,
		content: `Self-care does not need to be elaborate. Small, consistent habits often make **the biggest difference**.

## A simple checklist

- [x] Get some daylight in the morning
- [ ] Move your body in a way you enjoy
- [ ] Keep a regular sleep schedule
- [ ] Spend a few minutes without your phone
- [ ] Reach out to someone you care about

Pick *one* and try it for a week before adding another.`
	},
	{
		title: 'Why Sleep Matters More Than You Think',
		category: 'Self-care',
		publishedDaysAgo: 42,
		content: `Sleep and mood are closely connected. A few bad nights can make everything feel harder — and stress, in turn, makes it harder to sleep.

## Breaking the cycle

- Keep **consistent wake-up times**, even on weekends.
- Limit screens before bed.
- Reserve your bed for sleep.

## When to seek help

If sleep problems last for *several weeks*, it is worth talking about them in therapy or with your doctor.`
	},
	{
		title: 'Recognising the Early Signs of Burnout',
		category: 'Stress & Burnout',
		publishedDaysAgo: 35,
		content: `Burnout rarely appears overnight. It usually builds up slowly, which makes it easy to overlook.

## Early warning signs

1. Constant tiredness that rest does not fix
2. Growing cynicism about work
3. Feeling less effective
4. Withdrawing from people you normally enjoy

> If you recognise yourself in this, it is a signal to **slow down** — not to push harder.`
	},
	{
		title: 'How to Recover After a Stressful Period',
		category: 'Stress & Burnout',
		publishedDaysAgo: 28,
		content: `After a demanding period, your body and mind need time to return to balance.

## Plan genuine rest

Plan genuine rest, *not just a break from work*. Notice what actually restores you:

- nature,
- time with friends,
- a creative hobby.

## Be patient

Recovery is **rarely linear**, and some days will feel harder than others.`
	},
	{
		title: 'Is Therapy Only for People in Crisis?',
		category: 'Therapy Basics',
		publishedDaysAgo: 20,
		content: `**Not at all.** Many people come to therapy because they want to:

- understand themselves better,
- improve their relationships,
- work through a decision.

Therapy can be a space for *growth*, not only for repair. You do not need to wait until things fall apart to seek support — you can [book a session](/book) whenever you feel ready.`
	},
	{
		title: 'Social Anxiety: Practical First Steps',
		category: 'Anxiety',
		publishedDaysAgo: 12,
		content: `Social anxiety often makes us avoid the very situations that could help us feel more confident.

## Start with small steps

- [ ] Ask a shop assistant a question
- [ ] Join a conversation for a few minutes
- [ ] Say hello to a neighbour

Each step teaches your brain that the situation is **safer than it predicted**.`
	},
	{
		title: 'A Note on Mindfulness',
		category: null,
		publishedDaysAgo: 5,
		content: `Mindfulness simply means paying attention to the present moment *without judging it*.

You do not need special equipment or long meditation sessions.
Even **one minute** of focusing on your breath during a busy day counts.`
	},
	{
		title: 'Coping With Change and Uncertainty',
		category: 'Stress & Burnout',
		publishedDaysAgo: null,
		content: `*Draft:* thoughts on how to stay steady when life changes faster than we would like.

## TODO

- [ ] Add practical exercises
- [ ] Add a short personal example`
	},
	{
		title: 'Supporting a Partner With Depression',
		category: 'Relationships',
		publishedDaysAgo: null,
		content: `*Draft:* how to support someone you love while also taking care of yourself.`
	}
];
