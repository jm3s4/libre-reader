import type { TextNode } from '$lib/types';
import type { Parser } from './parser';

export class PlaintextParser implements Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getTextNodes(): TextNode[] {
		const words = this.#text.match(/\S+/g) || [];

		const textNodes: TextNode[] = words.map((word, idx) => ({
			id: idx,
			kind: 'paragraph',
			value: word,
		}));

		return textNodes;
	}
}
