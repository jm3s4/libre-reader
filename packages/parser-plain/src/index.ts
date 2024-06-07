import type { LectoraNode } from 'lectora';

export class Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getNodes(): LectoraNode[] {
		const words: string[] = this.#text.match(/\S+/g) || [];

		const nodes: LectoraNode[] = words.map((word, idx) => ({
			id: idx,
			kind: 'paragraph',
			value: word,
		}));

		return nodes;
	}
}
