'use client';

import { buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
	Bold,
	Code,
	Heading,
	Italic,
	Link,
	List,
	ListOrdered,
	ListTodo,
	type LucideIcon,
	Quote,
	Strikethrough
} from 'lucide-react';
import { createElement, useEffect } from 'react';

type ToolbarButton = {
	tag: `md-${string}`;
	label: string;
	icon: LucideIcon;
	level?: number;
};

const buttonGroups: ToolbarButton[][] = [
	[
		{ tag: 'md-header', label: 'Heading', icon: Heading, level: 2 },
		{ tag: 'md-bold', label: 'Bold', icon: Bold },
		{ tag: 'md-italic', label: 'Italic', icon: Italic },
		{ tag: 'md-strikethrough', label: 'Strikethrough', icon: Strikethrough }
	],
	[
		{ tag: 'md-quote', label: 'Quote', icon: Quote },
		{ tag: 'md-code', label: 'Code', icon: Code },
		{ tag: 'md-link', label: 'Link', icon: Link }
	],
	[
		{ tag: 'md-unordered-list', label: 'Bulleted list', icon: List },
		{ tag: 'md-ordered-list', label: 'Numbered list', icon: ListOrdered },
		{ tag: 'md-task-list', label: 'Task list', icon: ListTodo }
	]
];

type MarkdownToolbarProps = {
	textareaId: string;
};

export const MarkdownToolbar = ({ textareaId }: MarkdownToolbarProps) => {
	useEffect(() => {
		void import('@github/markdown-toolbar-element');
	}, []);

	return createElement(
		'markdown-toolbar',
		{ for: textareaId, className: 'flex flex-wrap items-center gap-1' },
		buttonGroups.map((group, index) => (
			<div key={group[0].tag} className="flex items-center gap-1">
				{index > 0 && <Separator orientation="vertical" className="mr-1 h-5" />}
				{group.map(({ tag, label, icon: Icon, level }) =>
					createElement(
						tag,
						{
							'key': tag,
							'aria-label': label,
							'title': label,
							level,
							'className': buttonVariants({
								variant: 'ghost',
								size: 'icon-sm',
								className: 'cursor-pointer'
							})
						},
						<Icon />
					)
				)}
			</div>
		))
	);
};
