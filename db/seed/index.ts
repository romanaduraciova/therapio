import { TZDate } from '@date-fns/tz';
import { loadEnvConfig } from '@next/env';
import { addDays, startOfDay } from 'date-fns';

loadEnvConfig(process.cwd());

const DAY_MS = 24 * 60 * 60 * 1000;

const main = async () => {
	const { db } = await import('../index');
	const {
		account,
		availabilityBlock,
		booking,
		bookingType,
		category,
		clientNote,
		post,
		user
	} = await import('../schema');
	const { and, gt, inArray, lt, notInArray } = await import('drizzle-orm');
	const { seedCategories } = await import('./categories');
	const { seedPosts } = await import('./blog');
	const { seedBookingTypes } = await import('./booking-types');
	const { seedClients } = await import('./clients');
	const { seedAvailability } = await import('./availability');
	const { APP_TIME_ZONE } = await import('../../lib/datetime');
	const { slugify } = await import('../../modules/blog/slug');

	const reset = process.argv.includes('--reset');

	await db.transaction(async tx => {
		if (reset) {
			const seededClientIds = tx
				.select({ id: user.id })
				.from(user)
				.where(
					inArray(
						user.email,
						seedClients.map(c => c.email)
					)
				);
			const seededBlockIds = (
				await tx
					.select({ id: booking.availabilityBlockId })
					.from(booking)
					.where(inArray(booking.clientId, seededClientIds))
			).map(b => b.id);

			await tx
				.delete(booking)
				.where(inArray(booking.clientId, seededClientIds));
			await tx
				.delete(availabilityBlock)
				.where(
					and(
						inArray(availabilityBlock.id, seededBlockIds),
						notInArray(
							availabilityBlock.id,
							tx.select({ id: booking.availabilityBlockId }).from(booking)
						)
					)
				);
			await tx
				.delete(clientNote)
				.where(inArray(clientNote.clientId, seededClientIds));
			await tx.delete(account).where(inArray(account.userId, seededClientIds));
			await tx.delete(user).where(inArray(user.id, seededClientIds));
			await tx.delete(post);
			await tx.delete(category);
			await tx
				.delete(bookingType)
				.where(
					notInArray(
						bookingType.id,
						tx.select({ id: booking.bookingTypeId }).from(booking)
					)
				);
			console.log(
				'Cleared seeded clients, existing posts, categories and unused booking types.'
			);
		}

		const insertedBookingTypes = await tx
			.insert(bookingType)
			.values(seedBookingTypes)
			.onConflictDoNothing()
			.returning({ id: bookingType.id });

		const bookingTypeByName = new Map(
			(
				await tx
					.select({
						id: bookingType.id,
						name: bookingType.name,
						durationMin: bookingType.durationMin,
						priceCzk: bookingType.priceCzk
					})
					.from(bookingType)
			).map(t => [t.name, t])
		);

		const insertedClients = await tx
			.insert(user)
			.values(
				seedClients.map(c => ({
					name: c.name,
					email: c.email,
					phone: c.phone,
					role: 'client' as const
				}))
			)
			.onConflictDoNothing()
			.returning({ id: user.id, email: user.email });

		const today = startOfDay(new TZDate(Date.now(), APP_TIME_ZONE));
		const atHour = (daysFromNow: number, hour: number) =>
			new Date(addDays(today, daysFromNow).setHours(hour));

		const findOverlappingBlock = async (startsAt: Date, endsAt: Date) => {
			const [found] = await tx
				.select({
					id: availabilityBlock.id,
					startsAt: availabilityBlock.startsAt,
					endsAt: availabilityBlock.endsAt
				})
				.from(availabilityBlock)
				.where(
					and(
						lt(availabilityBlock.startsAt, endsAt),
						gt(availabilityBlock.endsAt, startsAt)
					)
				)
				.limit(1);

			return found;
		};

		let blockCount = 0;

		for (let day = 0; day < seedAvailability.days; day++) {
			if (
				!seedAvailability.workingDays.includes(addDays(today, day).getDay())
			) {
				continue;
			}

			for (const b of seedAvailability.blocks) {
				const startsAt = atHour(day, b.fromHour);
				const endsAt = atHour(day, b.toHour);

				if (await findOverlappingBlock(startsAt, endsAt)) {
					continue;
				}

				await tx.insert(availabilityBlock).values({ startsAt, endsAt });
				blockCount++;
			}
		}

		let bookingCount = 0;

		for (const inserted of insertedClients) {
			const client = seedClients.find(c => c.email === inserted.email)!;

			if (client.hasAccount) {
				await tx.insert(account).values({
					accountId: String(Math.floor(Math.random() * 1e8)),
					providerId: 'github',
					userId: inserted.id,
					updatedAt: new Date()
				});
			}

			if (client.notes.length > 0) {
				await tx.insert(clientNote).values(
					client.notes.map(n => ({
						clientId: inserted.id,
						noteDate: new Date(addDays(today, -n.daysAgo).setHours(12)),
						text: n.text
					}))
				);
			}

			for (const b of client.bookings) {
				const type = bookingTypeByName.get(b.type);

				if (!type) {
					throw new Error(`Unknown booking type "${b.type}"`);
				}

				const startsAt = atHour(b.daysFromNow, b.hour);
				const endsAt = new Date(
					startsAt.getTime() + type.durationMin * 60 * 1000
				);
				const existingBlock = await findOverlappingBlock(startsAt, endsAt);

				if (
					existingBlock &&
					(existingBlock.startsAt > startsAt || existingBlock.endsAt < endsAt)
				) {
					throw new Error(
						`Booking of ${client.email} at ${startsAt.toISOString()} does not fit its availability block`
					);
				}

				const [block] = existingBlock
					? [existingBlock]
					: await tx
							.insert(availabilityBlock)
							.values({ startsAt, endsAt })
							.returning({ id: availabilityBlock.id });
				const cancelled = b.status === 'cancelled';

				await tx.insert(booking).values({
					clientId: inserted.id,
					bookingTypeId: type.id,
					availabilityBlockId: block.id,
					startsAt,
					endsAt,
					format: b.format,
					status: b.status,
					priceCzk: type.priceCzk,
					cancelledBy: cancelled ? 'client' : null,
					cancelledAt: cancelled ? addDays(startsAt, -2) : null,
					createdAt: addDays(startsAt, -7)
				});
				bookingCount++;
			}
		}

		const insertedCategories = await tx
			.insert(category)
			.values(
				seedCategories.map(c => ({ name: c.name, slug: slugify(c.name) }))
			)
			.onConflictDoNothing()
			.returning({ id: category.id });

		const categoryIdBySlug = new Map(
			(
				await tx.select({ id: category.id, slug: category.slug }).from(category)
			).map(c => [c.slug, c.id])
		);

		const now = Date.now();
		const insertedPosts = await tx
			.insert(post)
			.values(
				seedPosts.map(p => {
					const published = p.publishedDaysAgo !== null;
					return {
						title: p.title,
						slug: slugify(p.title),
						content: p.content,
						categoryId: p.category
							? (categoryIdBySlug.get(slugify(p.category)) ?? null)
							: null,
						published,
						publishedAt: published
							? new Date(now - p.publishedDaysAgo! * DAY_MS)
							: null
					};
				})
			)
			.onConflictDoNothing()
			.returning({ id: post.id });

		console.log(
			[
				`Seeded (existing rows skipped):`,
				`  ${blockCount} availability blocks for the next ${seedAvailability.days} days`,
				`  ${insertedBookingTypes.length}/${seedBookingTypes.length} booking types`,
				`  ${insertedClients.length}/${seedClients.length} clients (${bookingCount} bookings)`,
				`  ${insertedCategories.length}/${seedCategories.length} categories`,
				`  ${insertedPosts.length}/${seedPosts.length} posts`
			].join('\n')
		);
	});
};

main().catch(error => {
	console.error(error);
	process.exit(1);
});
