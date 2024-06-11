import { type LibreReaderNode, generateChildNodeId } from 'librereader';

export class Parser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	getNodes(): LibreReaderNode[] {
		const words: string[] = this.#text.match(/\S+/g) || [];

		const nodes: LibreReaderNode[] = words.map((word, idx) => ({
			id: generateChildNodeId(idx),
			kind: 'text',
			value: word,
		}));

		return nodes;
	}
}
