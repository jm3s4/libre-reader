import type { LibreReaderParsedNode, LibreReaderParser } from 'libre-reader';

export class Parser implements LibreReaderParser {
	#text: string;

	constructor(text: string) {
		this.#text = text;
	}

	*getNodes(): Iterable<LibreReaderParsedNode> {
		const words: string[] = this.#text.match(/\S+/g) || [];

		for (const [_, word] of words.entries()) {
			yield {
				kind: 'text',
				page: 1,
				value: word,
			};
		}
	}
}
