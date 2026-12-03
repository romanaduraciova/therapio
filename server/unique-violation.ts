import 'server-only';

const findUniqueViolation = (error: unknown): string | null => {
	if (!(error instanceof Error)) {
		return null;
	}

	const match = /UNIQUE constraint failed: (\S+)/.exec(error.message);

	return match ? match[1] : findUniqueViolation(error.cause);
};

export const onUniqueViolation =
	<T>(resultsByColumn: Record<string, T>) =>
	(error: unknown): T => {
		const column = findUniqueViolation(error);
		const result = column ? resultsByColumn[column] : undefined;

		if (result) {
			return result;
		}

		throw error;
	};
