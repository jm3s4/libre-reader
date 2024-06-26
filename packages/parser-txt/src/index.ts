import {
	type LibreReaderParsedNode,
	type LibreReaderParser,
	type LibreReaderParserResultMetadata,
	tokenize,
} from '@libre-reader/core';

export class Parser implements LibreReaderParser {
	#text: string;
	#wordCount = 0;

	constructor(text: string) {
		this.#text = text;
	}

	*getNode(): Iterable<LibreReaderParsedNode> {
		const words = tokenize(this.#text);

		for (const [_, word] of words.entries()) {
			this.#wordCount += 1;

			yield {
				kind: 'text',
				page: 1,
				value: word,
			};
		}
	}

	getMetadata(): LibreReaderParserResultMetadata | undefined {
		return {
			wordCount: this.#wordCount,
		};
	}
}
