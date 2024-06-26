import {
	type LibreReaderParsedNode,
	type LibreReaderParser,
	type LibreReaderParserResultMetadata,
	tokenize,
} from '@libre-reader/core';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';

GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export class Parser implements LibreReaderParser {
	#buffer: ArrayBuffer;
	#wordCount = 0;

	constructor(buffer: ArrayBuffer) {
		this.#buffer = buffer;
	}

	async *getNode(): AsyncIterable<LibreReaderParsedNode> {
		const pdf = await getDocument({ data: this.#buffer }).promise;

		for (let i = 0; i < pdf.numPages; i++) {
			const page = await pdf.getPage(i + 1);
			const { items } = await page.getTextContent();

			for (const item of items) {
				if ('str' in item && item.str.trim()) {
					const words = tokenize(item.str);

					for (const [_, word] of words.entries()) {
						this.#wordCount += 1;

						yield {
							kind: 'text',
							value: word,
							page: i,
						};
					}
				}
			}
		}
	}

	async getMetadata(): Promise<LibreReaderParserResultMetadata | undefined> {
		const pdf = await getDocument({ data: this.#buffer }).promise;

		console.log('Attachments', await pdf.getAttachments());
		console.log('Metadata', await pdf.getMetadata());
		console.log('Outline', await pdf.getOutline());

		return {
			pageCount: pdf.numPages,
			wordCount: this.#wordCount,
		};
	}
}
