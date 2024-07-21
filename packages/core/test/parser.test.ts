import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../src/node.ts';
import { type LibreReaderParser, LibreReaderParserLoader } from '../src/parser.ts';
import type { LibreReader } from '../src/reader.ts';
import { createMockParser } from './__mocks__/parser.ts';
import { createMockReader } from './__mocks__/reader.ts';

describe('LibreReaderParserLoader', () => {
	let mockNodes: LibreReaderNode[];
	let mockParser: LibreReaderParser;
	let mockReader: LibreReader;

	beforeEach(async () => {
		mockNodes = [
			{ id: 0, kind: 'text', value: 'Node 1' },
			{ id: 1, kind: 'text', value: 'Node 2' },
			{ id: 2, kind: 'text', value: 'Node 3' },
			{ id: 3, kind: 'text', value: 'Node 4' },
			{ id: 4, kind: 'text', value: 'Node 5' },
		];
		mockParser = createMockParser(mockNodes);
		mockReader = await createMockReader();
	});

	it('throws an error if no parser is provided', async () => {
		const loader = new LibreReaderParserLoader(undefined as unknown as LibreReaderParser);

		await expect(loader.load(mockReader)).rejects.toThrowError(/no parser provided/gi);
	});

	it('loads nodes on demand correctly', async () => {
		const loader = new LibreReaderParserLoader(mockParser);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(5);
		expect(mockReader.context.nodesList.get(0)?.value).toBe('Node 1');
		expect(mockReader.context.nodesList.get(1)?.value).toBe('Node 2');
		expect(mockReader.context.nodesList.get(2)?.value).toBe('Node 3');
		expect(mockReader.context.nodesList.get(3)?.value).toBe('Node 4');
		expect(mockReader.context.nodesList.get(4)?.value).toBe('Node 5');
	});

	it('handles hyphenated words correctly', async () => {
		mockNodes = [
			{ id: 0, kind: 'text', value: 'there' },
			{ id: 1, kind: 'text', value: 'is' },
			{ id: 2, kind: 'text', value: 'a' },
			{ id: 3, kind: 'text', value: 'par-' },
			{ id: 4, kind: 'text', value: 'tial' },
			{ id: 5, kind: 'text', value: 'word' },
		];
		mockParser = createMockParser(mockNodes);
		const loader = new LibreReaderParserLoader(mockParser);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(5);
		expect(mockReader.context.nodesList.get(0)?.value).toBe('there');
		expect(mockReader.context.nodesList.get(1)?.value).toBe('is');
		expect(mockReader.context.nodesList.get(2)?.value).toBe('a');
		expect(mockReader.context.nodesList.get(3)?.value).toBe('partial');
		expect(mockReader.context.nodesList.get(4)?.value).toBe('word');
	});

	it('handles empty nodes array correctly', async () => {
		mockNodes = [];
		mockParser = createMockParser(mockNodes);
		const loader = new LibreReaderParserLoader(mockParser);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(0);
		expect(mockReader.context.state.hasLoadedAllNodes).toBe(true);
	});

	it('handles nodes with different kinds and metadata', async () => {
		mockNodes = [
			{ id: 0, kind: 'text', value: 'Text node', page: 1 },
			{ id: 1, kind: 'heading2', value: 'Heading 2', metadata: { anchorId: 'section-1' } },
			{ id: 2, kind: 'code', value: 'console.log("Hello");', metadata: { language: 'javascript' } },
			{ id: 3, kind: 'link', value: 'https://example.com', metadata: { title: 'Example Site' } },
			{ id: 4, kind: 'table', value: 'Table content', metadata: { rows: 3, columns: 2 } },
		];
		mockParser = createMockParser(mockNodes);
		const loader = new LibreReaderParserLoader(mockParser);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(5);
		for (const node of mockNodes) {
			expect(mockReader.context.nodesList.get(node.id)).toEqual(node);
		}
	});

	it('emits an event when the parser loads the first batch of displayable nodes', async () => {
		const loader = new LibreReaderParserLoader(mockParser);
		const onFirstNodesLoaded = vi.fn();
		mockReader.events.on('loadFirstNodes', onFirstNodesLoaded);
		await loader.load(mockReader);

		expect(onFirstNodesLoaded).toHaveBeenCalled();
		expect(mockReader.context.state.hasLoadedFirstNodes).toBe(true);
	});

	it('emits an event when the parser loads all nodes', async () => {
		const loader = new LibreReaderParserLoader(mockParser);
		const onAllNodesLoaded = vi.fn();
		mockReader.events.on('loadAllNodes', onAllNodesLoaded);
		await loader.load(mockReader);

		expect(onAllNodesLoaded).toHaveBeenCalled();
		expect(mockReader.context.state.hasLoadedAllNodes).toBe(true);
	});
});
