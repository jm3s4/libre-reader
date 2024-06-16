import type { LibreReaderNode, LibreReaderParser } from 'librereader';

export class Parser implements LibreReaderParser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	*getNodes(): Iterable<LibreReaderNode> {
		let nodeId = 0;

		const words: string[] = this.#text.match(/\S+/g) || [];

		for (const [idx, word] of words.entries()) {
			yield {
				id: nodeId,
				kind: 'text',
				page: idx + 1,
				value: word,
			};

			nodeId++;
		}
	}
}
