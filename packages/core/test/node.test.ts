import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReaderNode, LibreReaderNodesLoader } from '../src/node.ts';
import type { LibreReader } from '../src/reader.ts';
import { createMockReader } from './__mocks__/reader.ts';

describe('LibreReaderNodesLoader', () => {
	let mockNodes: LibreReaderNode[];
	let mockReader: LibreReader;

	beforeEach(async () => {
		mockNodes = [
			{ id: 0, kind: 'text', value: 'Node 1' },
			{ id: 1, kind: 'text', value: 'Node 2' },
			{ id: 2, kind: 'text', value: 'Node 3' },
			{ id: 3, kind: 'text', value: 'Node 4' },
			{ id: 4, kind: 'text', value: 'Node 5' },
		];
		mockReader = await createMockReader();
	});

	it('loads nodes correctly', async () => {
		const loader = new LibreReaderNodesLoader(mockNodes);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(5);
		expect(mockReader.context.nodesList.get(0)).toEqual(mockNodes[0]);
		expect(mockReader.context.nodesList.get(1)).toEqual(mockNodes[1]);
		expect(mockReader.context.nodesList.get(2)).toEqual(mockNodes[2]);
		expect(mockReader.context.nodesList.get(3)).toEqual(mockNodes[3]);
		expect(mockReader.context.nodesList.get(4)).toEqual(mockNodes[4]);
	});

	it('handles empty nodes array correctly', async () => {
		const loader = new LibreReaderNodesLoader([]);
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
		const loader = new LibreReaderNodesLoader(mockNodes);
		await loader.load(mockReader);

		expect(mockReader.context.nodesList.size).toBe(5);
		for (const node of mockNodes) {
			expect(mockReader.context.nodesList.get(node.id)).toEqual(node);
		}
	});

	it('emits an event when the parser loads the first batch of displayable nodes', async () => {
		const loader = new LibreReaderNodesLoader(mockNodes);
		const onFirstNodesLoaded = vi.fn();
		mockReader.events.on('loadFirstNodes', onFirstNodesLoaded);

		await loader.load(mockReader);

		expect(onFirstNodesLoaded).toHaveBeenCalledTimes(1);
		expect(mockReader.context.state.hasLoadedFirstNodes).toBe(true);
	});

	it('emits an event when all nodes are loaded', async () => {
		const loader = new LibreReaderNodesLoader(mockNodes);
		const onAllNodesLoaded = vi.fn();
		mockReader.events.on('loadAllNodes', onAllNodesLoaded);

		await loader.load(mockReader);

		expect(onAllNodesLoaded).toHaveBeenCalledTimes(1);
		expect(mockReader.context.state.hasLoadedAllNodes).toBe(true);
	});
});
