import type { Nodes } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { gfm } from 'micromark-extension-gfm';

const parse = (markdown: string) =>
	fromMarkdown(markdown, {
		extensions: [gfm()],
		mdastExtensions: [gfmFromMarkdown()]
	});

const containsH1 = (node: Nodes): boolean =>
	(node.type === 'heading' && node.depth === 1) ||
	('children' in node && node.children.some(containsH1));

export const hasH1 = (markdown: string) => containsH1(parse(markdown));

const blockParents = new Set<Nodes['type']>([
	'root',
	'blockquote',
	'list',
	'listItem',
	'table',
	'tableRow',
	'footnoteDefinition'
]);

const toText = (node: Nodes): string => {
	if (node.type === 'break') return ' ';
	if (node.type === 'code') return '';
	if ('value' in node && node.type !== 'html') return node.value;
	if (!('children' in node)) return '';

	return node.children.map(toText).join(blockParents.has(node.type) ? ' ' : '');
};

export const toPlainText = (markdown: string) =>
	toText(parse(markdown)).replace(/\s+/g, ' ').trim();
