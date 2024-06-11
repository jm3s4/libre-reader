import { describe, expect, it } from 'bun:test';
import { isLibreReaderChildNode } from 'librereader';
import { Parser } from '../src/index.ts';

describe('parser-txt', () => {
	it('should return an empty array when the text is empty', () => {
		const parser = new Parser('');
		expect(parser.getNodes()).toEqual([]);
	});

	it('should return an array of TextNodes when the text is not empty', () => {
		const parser = new Parser('Hello World');
		const textNodes = parser.getNodes();

		for (const node of textNodes) {
			expect(typeof node.id).toBe('number');
			expect(node.id).toBeGreaterThanOrEqual(0);
			expect(node.kind).toBe('text');
		}

		expect(textNodes.filter(isLibreReaderChildNode).map((node) => node.value)).toEqual(['Hello', 'World']);
	});

	it('should ignore extra spaces between words', () => {
		const parser = new Parser('Hello   World');
		const textNodes = parser.getNodes();

		for (const node of textNodes) {
			expect(typeof node.id).toBe('number');
			expect(node.id).toBeGreaterThanOrEqual(0);
			expect(node.kind).toBe('text');
		}

		expect(textNodes.filter(isLibreReaderChildNode).map((node) => node.value)).toEqual(['Hello', 'World']);
	});

	it('should separate punctuation from words', () => {
		const parser = new Parser('Hello, World!');
		const textNodes = parser.getNodes();

		for (const node of textNodes) {
			expect(typeof node.id).toBe('number');
			expect(node.id).toBeGreaterThanOrEqual(0);
			expect(node.kind).toBe('text');
		}

		expect(textNodes.filter(isLibreReaderChildNode).map((node) => node.value)).toEqual(['Hello,', 'World!']);
	});

	it('should handle newline characters correctly', () => {
		const parser = new Parser('Hello\nWorld');
		const textNodes = parser.getNodes();

		for (const node of textNodes) {
			expect(typeof node.id).toBe('number');
			expect(node.id).toBeGreaterThanOrEqual(0);
			expect(node.kind).toBe('text');
		}

		expect(textNodes.filter(isLibreReaderChildNode).map((node) => node.value)).toEqual(['Hello', 'World']);
	});

	it('should return unique ids for each TextNode', () => {
		const parser = new Parser('Hello World');
		const textNodes = parser.getNodes();

		const ids = textNodes.map((node) => node.id);
		const uniqueIds = [...new Set(ids)];

		expect(ids.length).toBe(uniqueIds.length);
	});

	it('should handle very large books correctly and efficiently', () => {
		const startTime = Date.now();
		const expectedWordCount = 250 * 5000; // Approximate word count (250 per page) of a 5000-page book
		const expectedMaxElapsedTimeInMs = 1000;
		const book = 'Loremipsumedolorsit '.repeat(expectedWordCount);

		const parser = new Parser(book);
		const textNodes = parser.getNodes();

		expect(textNodes.length).toBe(expectedWordCount);

		// Check the structure of the first and last TextNode as representative samples
		expect(typeof textNodes[0].id).toBe('number');
		expect(textNodes[0].id).toBeGreaterThanOrEqual(0);
		expect(textNodes[0].kind).toBe('text');
		expect(typeof textNodes.at(-1)?.id).toBe('number');
		expect(textNodes.at(-1)?.id).toBeGreaterThanOrEqual(0);
		expect(textNodes.at(-1)?.kind).toBe('text');

		const endTime = Date.now();
		const elapsedTime = endTime - startTime;

		// biome-ignore lint/suspicious/noConsoleLog: <explanation>
		// biome-ignore lint/nursery/noConsole: <explanation>
		console.log(`${Intl.NumberFormat().format(expectedWordCount)} words processed - Time taken: ${elapsedTime}ms`);
		expect(elapsedTime).toBeLessThan(expectedMaxElapsedTimeInMs);
	});
});
