import type { LibreReaderParsedNode, LibreReaderParser } from 'libre-reader';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';

GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export class Parser implements LibreReaderParser {
	#buffer: ArrayBuffer;

	constructor(buffer: ArrayBuffer) {
		this.#buffer = buffer;
	}

	async *getNodes(): AsyncIterable<LibreReaderParsedNode> {
		const pdf = await getDocument({ data: this.#buffer }).promise;

		console.log('Attachments', await pdf.getAttachments());
		console.log('Metadata', await pdf.getMetadata());
		console.log('Outline', await pdf.getOutline());

		for (let i = 0; i < pdf.numPages; i++) {
			const page = await pdf.getPage(i + 1);
			const { items } = await page.getTextContent();

			for (const item of items) {
				if ('str' in item && item.str.trim()) {
					const words: string[] = item.str.match(/\S+/g) || [];

					for (const [_, word] of words.entries()) {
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
}
