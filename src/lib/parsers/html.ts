import { browser } from '$app/environment';
import type { TextNode, TextNodeKind } from '$lib/types';
import type { Parser } from './parser';

export class HtmlParser implements Parser {
	#document: Document | undefined;

	constructor(html: string) {
		if (!browser) {
			return;
		}

		const document = new DOMParser().parseFromString(html, 'text/html');
		this.#document = document;
	}

	getTextNodes(): TextNode[] {
		if (!this.#document) {
			return [];
		}

		const textNodes: TextNode[] = [];

		const getKind = (node: ChildNode): TextNodeKind => {
			switch (node.parentNode?.nodeName) {
				case 'H1':
					return 'heading1';

				case 'H2':
					return 'heading2';

				case 'H3':
					return 'heading3';

				case 'H4':
					return 'heading4';

				case 'H5':
					return 'heading5';

				case 'H6':
					return 'heading6';

				case 'SPAN':
					return 'span';

				case 'P':
					return 'paragraph';

				case 'BLOCKQUOTE':
					return 'blockquote';

				case 'CODE':
					return 'code';

				case 'A':
					return 'link';

				case 'UL':
					return 'unorderedList';

				case 'OL':
					return 'orderedList';

				case 'LI':
					return 'listItem';

				case 'IMG':
					return 'image';

				case 'VIDEO':
					return 'video';

				default:
					return 'span';
			}
		};

		const walk = (node: ChildNode) => {
			if (node.nodeType === Node.TEXT_NODE) {
				const value = node.textContent?.trim();
				if (value) {
					textNodes.push({
						id: textNodes.length,
						kind: getKind(node),
						value,
					});
				}
			} else if (node.nodeType === Node.ELEMENT_NODE) {
				for (const child of node.childNodes) {
					walk(child);
				}
			}
		};

		walk(this.#document.body);

		return textNodes;
	}
}
