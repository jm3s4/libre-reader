import { type Mocked, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderParser } from '../src/parser.ts';
import { createMockParser } from './__mocks__/parser.ts';
import { createMockReader } from './__mocks__/reader.ts';

describe('reader', () => {
	let mockParser: Mocked<LibreReaderParser>;

	beforeEach(() => {
		vi.useFakeTimers({ shouldAdvanceTime: true });

		mockParser = createMockParser([
			{ kind: 'text', value: 'Node 1' },
			{ kind: 'text', value: 'Node 2' },
			{ kind: 'text', value: 'Node 3' },
			{ kind: 'text', value: 'Node 4' },
			{ kind: 'text', value: 'Node 5' },
		]);
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('loads nodes automatically if option `nodes` is provided', async () => {
		const reader = await createMockReader({
			nodes: [
				{ id: 0, kind: 'text', value: 'Node 1' },
				{ id: 1, kind: 'text', value: 'Node 2' },
			],
		});

		expect(reader.context.nodesList.size).toBe(2);

		setTimeout(() => {
			expect(reader.context.state.hasLoadedAllNodes).toBe(true);
		});
	});

	it('loads nodes automatically on demand if option `parser` is provided', async () => {
		const reader = await createMockReader({ parser: mockParser });

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(reader.context.nodesList.size).toBe(5);

		for (const node of reader.context.nodesList.values()) {
			expect(node.id).toBeDefined();
		}

		setTimeout(() => {
			expect(reader.context.state.hasLoadedAllNodes).toBe(true);
		});
	});
});
