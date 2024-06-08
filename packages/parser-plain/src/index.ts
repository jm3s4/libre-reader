import type { LibreReaderNode } from 'librereader';

export class Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getNodes(): LibreReaderNode[] {
		const words: string[] = this.#text.match(/\S+/g) || [];

		const nodes: LibreReaderNode[] = words.map((word, idx) => ({
			id: idx,
			kind: 'paragraph',
			value: word,
		}));

		return nodes;
	}
}
