import { DeleteNoteDialog } from '@/components/admin/clients/delete-note-dialog';
import { EditNoteDialog } from '@/components/admin/clients/edit-note-dialog';
import {
	Card,
	CardAction,
	CardContent,
	CardHeader,
	CardTitle
} from '@/components/ui/card';
import { formatDate } from '@/lib/datetime';

type ClientNoteCardProps = {
	id: string;
	noteDate: Date;
	text: string;
};

export const ClientNoteCard = ({ id, noteDate, text }: ClientNoteCardProps) => (
	<Card size="sm">
		<CardHeader>
			<CardTitle>{formatDate(noteDate)}</CardTitle>
			<CardAction className="flex gap-2">
				<EditNoteDialog noteId={id} text={text} />
				<DeleteNoteDialog noteId={id} />
			</CardAction>
		</CardHeader>
		<CardContent>
			<p className="leading-relaxed wrap-anywhere whitespace-pre-line">
				{text}
			</p>
		</CardContent>
	</Card>
);
