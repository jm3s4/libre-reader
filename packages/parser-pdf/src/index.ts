import type { LibreReaderNode, LibreReaderParser } from 'librereader';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';

GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

export class Parser implements LibreReaderParser {
	#buffer: ArrayBuffer;

	constructor(buffer: ArrayBuffer) {
		this.#buffer = buffer;
	}

	async *getNodes(): AsyncIterable<LibreReaderNode> {
		const pdf = await getDocument({ data: this.#buffer }).promise;

		let nodeIdx = 0;

		for (let i = 0; i < pdf.numPages; i++) {
			const page = await pdf.getPage(i + 1);
			const { items } = await page.getTextContent();

			for (const item of items) {
				if ('str' in item && item.str.trim()) {
					const words: string[] = item.str.match(/\S+/g) || [];

					for (const [idx, word] of words.entries()) {
						yield {
							idx: nodeIdx,
							kind: 'text',
							value: word,
							page: idx + 1,
						};

						nodeIdx++;
					}
				}
			}
		}
	}
}
