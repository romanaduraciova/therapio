import type { Nodes } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';

const containsH1 = (node: Nodes): boolean =>
	(node.type === 'heading' && node.depth === 1) ||
	('children' in node && node.children.some(containsH1));

export const hasH1 = (markdown: string) => containsH1(fromMarkdown(markdown));
