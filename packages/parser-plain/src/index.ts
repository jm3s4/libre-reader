import type { LectorNode } from '@lector/core';

export class Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getNodes(): LectorNode[] {
		const words: string[] = this.#text.match(/\S+/g) || [];

		const nodes: LectorNode[] = words.map((word, idx) => ({
			id: idx,
			kind: 'paragraph',
			value: word,
		}));

		return nodes;
	}
}
