import { ClientNoteCard } from '@/components/admin/clients/client-note-card';
import { ClientSessionsTable } from '@/components/admin/clients/client-sessions-table';
import { NewNoteDialog } from '@/components/admin/clients/new-note-dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toDateKey } from '@/lib/datetime';
import { getClientDetails } from '@/server/clients/queries';
import { ArrowLeft, Mail, Smartphone } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

export const generateMetadata = async ({
	params
}: PageProps<'/admin/clients/[id]'>): Promise<Metadata> => {
	const { id } = await params;
	const client = await getClientDetails(id);

	return { title: client?.name ?? 'Client' };
};

const ClientDetail = async ({
	params
}: Pick<PageProps<'/admin/clients/[id]'>, 'params'>) => {
	const { id } = await params;
	const client = await getClientDetails(id);

	if (!client) notFound();

	return (
		<Tabs defaultValue="sessions" className="min-h-0 flex-1 flex-col gap-6">
			<div className="flex shrink-0 flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex flex-col gap-2">
					<h1 className="font-heading text-4xl font-bold">{client.name}</h1>
					<div className="text-muted-foreground flex flex-col gap-1 text-sm sm:flex-row sm:gap-6">
						<span className="flex items-center gap-2">
							<Mail className="size-4" />
							{client.email}
						</span>
						{client.phone && (
							<span className="flex items-center gap-2">
								<Smartphone className="size-4" />
								{client.phone}
							</span>
						)}
					</div>
				</div>
				<TabsList>
					<TabsTrigger value="sessions">Sessions</TabsTrigger>
					<TabsTrigger value="notes">Notes</TabsTrigger>
				</TabsList>
			</div>
			<TabsContent value="sessions" className="flex min-h-0 flex-col gap-4">
				<h2 className="font-heading shrink-0 text-2xl font-bold">
					Session history
				</h2>
				<div className="min-h-0 flex-1">
					<ClientSessionsTable bookings={client.bookings} />
				</div>
			</TabsContent>
			<TabsContent
				value="notes"
				data-notes
				className="flex flex-col gap-4 pb-1"
			>
				<div className="flex items-center justify-between gap-4">
					<h2 className="font-heading text-2xl font-bold">Notes</h2>
					<NewNoteDialog clientId={client.id} today={toDateKey(new Date())} />
				</div>
				{client.clientNotes.length === 0 ? (
					<p className="text-muted-foreground py-6 text-center text-sm">
						No notes yet.
					</p>
				) : (
					client.clientNotes.map(note => (
						<ClientNoteCard
							key={note.id}
							id={note.id}
							noteDate={note.noteDate}
							text={note.text}
						/>
					))
				)}
			</TabsContent>
		</Tabs>
	);
};

const AdminClientPage = ({ params }: PageProps<'/admin/clients/[id]'>) => (
	<ScrollArea className="ml-[calc(50%-50vw)] flex h-[calc(100dvh-8rem-1px)] min-h-96 w-screen flex-col **:data-[slot=scroll-area-content]:h-full **:data-[slot=scroll-area-content]:min-w-0! has-data-notes:**:data-[slot=scroll-area-content]:h-auto">
		<div className="mx-auto flex h-full max-w-6xl flex-col gap-2 px-4">
			<Button
				variant="link"
				className="shrink-0 self-start px-0"
				nativeButton={false}
				render={<Link href="/admin/clients" />}
			>
				<ArrowLeft data-icon="inline-start" />
				Clients
			</Button>
			<Suspense
				fallback={
					<div className="flex flex-col gap-6">
						<div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
							<div className="flex flex-col gap-2">
								<Skeleton className="h-10 w-64" />
								<Skeleton className="h-5 w-80" />
							</div>
							<Skeleton className="h-10 w-48" />
						</div>
						<Skeleton className="h-8 w-56" />
						<Skeleton className="h-80 w-full" />
					</div>
				}
			>
				<ClientDetail params={params} />
			</Suspense>
		</div>
	</ScrollArea>
);

export default AdminClientPage;
