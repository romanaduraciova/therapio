import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkBreaks from 'remark-breaks';
import remarkGfm from 'remark-gfm';

type MarkdownProps = {
	content: string;
	className?: string;
};

export const Markdown = ({ content, className }: MarkdownProps) => (
	<div
		className={cn(
			'prose prose-neutral dark:prose-invert prose-headings:font-heading max-w-none wrap-break-word prose-p:text-justify prose-p:hyphens-auto prose-li:text-justify prose-li:hyphens-auto',
			'[&_.contains-task-list]:list-none [&_.contains-task-list]:ps-0 [&_.contains-task-list_.contains-task-list]:ps-6 [&_.task-list-item]:ps-0',
			'[&_.task-list-item>input]:m-0 [&_.task-list-item>input]:me-2 [&_.task-list-item>input]:align-middle',
			className
		)}
	>
		<ReactMarkdown remarkPlugins={[remarkGfm, remarkBreaks]}>
			{content}
		</ReactMarkdown>
	</div>
);
