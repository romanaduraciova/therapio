import { loadEnvConfig } from '@next/env';

loadEnvConfig(process.cwd());

const DAY_MS = 24 * 60 * 60 * 1000;

const main = async () => {
	const { db } = await import('../index');
	const { booking, bookingType, category, post } = await import('../schema');
	const { notInArray } = await import('drizzle-orm');
	const { seedCategories } = await import('./categories');
	const { seedPosts } = await import('./blog');
	const { seedBookingTypes } = await import('./booking-types');
	const { slugify } = await import('../../modules/blog/slug');

	const reset = process.argv.includes('--reset');

	await db.transaction(async tx => {
		if (reset) {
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
				'Cleared existing posts, categories and unused booking types.'
			);
		}

		const insertedBookingTypes = await tx
			.insert(bookingType)
			.values(seedBookingTypes)
			.onConflictDoNothing()
			.returning({ id: bookingType.id });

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
				`  ${insertedBookingTypes.length}/${seedBookingTypes.length} booking types`,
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
