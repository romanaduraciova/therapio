'use server';

import { db } from '@/db';
import { clientNote, user } from '@/db/schema';
import {
	type ClientActionResult,
	type CreateNoteInput,
	type CreateNoteResult,
	type NoteIdInput,
	type UpdateNoteInput,
	createNoteSchema,
	noteIdSchema,
	updateNoteSchema
} from '@/modules/client/schema';
import { clientTags } from '@/modules/client/tags';
import { authorizeTherapist } from '@/server/session';
import { and, eq } from 'drizzle-orm';
import { updateTag } from 'next/cache';

export const createClientNoteAction = async (
	input: CreateNoteInput
): Promise<CreateNoteResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = createNoteSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { clientId, text, noteDate } = parsed.data;

	const [client] = await db
		.select({ id: user.id })
		.from(user)
		.where(and(eq(user.id, clientId), eq(user.role, 'client')))
		.limit(1);

	if (!client) {
		return { ok: false, error: 'CLIENT_NOT_FOUND' };
	}

	const [created] = await db
		.insert(clientNote)
		.values({ clientId, text, noteDate: noteDate ?? new Date() })
		.returning({ id: clientNote.id });

	updateTag(clientTags.client(clientId));

	return { ok: true, noteId: created.id };
};

export const updateClientNoteAction = async (
	input: UpdateNoteInput
): Promise<ClientActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = updateNoteSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const { noteId, text, noteDate } = parsed.data;

	const [updated] = await db
		.update(clientNote)
		.set({ text, ...(noteDate ? { noteDate } : {}) })
		.where(eq(clientNote.id, noteId))
		.returning({ clientId: clientNote.clientId });

	if (!updated) {
		return { ok: false, error: 'NOTE_NOT_FOUND' };
	}

	updateTag(clientTags.client(updated.clientId));

	return { ok: true };
};

export const deleteClientNoteAction = async (
	input: NoteIdInput
): Promise<ClientActionResult> => {
	const denied = await authorizeTherapist();

	if (denied) {
		return { ok: false, error: denied };
	}

	const parsed = noteIdSchema.safeParse(input);

	if (!parsed.success) {
		return { ok: false, error: 'INVALID_INPUT' };
	}

	const [deleted] = await db
		.delete(clientNote)
		.where(eq(clientNote.id, parsed.data.noteId))
		.returning({ clientId: clientNote.clientId });

	if (!deleted) {
		return { ok: false, error: 'NOTE_NOT_FOUND' };
	}

	updateTag(clientTags.client(deleted.clientId));

	return { ok: true };
};
