import { type Mocked, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderParser } from '../src/parser.ts';
import { createReader } from '../src/reader.ts';
import { createMockParser } from './__mocks__/parser.ts';
import { createMockStorage } from './__mocks__/storage.ts';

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

	it('should load nodes if option `nodes` is provided', async () => {
		const reader = await createReader({
			nodes: [
				{ id: 0, kind: 'text', value: 'Node 1' },
				{ id: 1, kind: 'text', value: 'Node 2' },
			],
			inject: {
				storage: await createMockStorage(),
			},
		});

		expect(reader.context.nodesList.size).toBe(2);
		setTimeout(() => {
			expect(reader.context.state.hasLoadedAllNodes).toBe(true);
		});
	});

	it('should lazy load nodes if option `parser` is provided', async () => {
		const reader = await createReader({
			parser: mockParser,
			inject: {
				storage: await createMockStorage(),
			},
		});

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

	it('should ensure hyphenation is handled correctly by joining words when loading nodes lazily', async () => {
		mockParser = createMockParser([
			{ kind: 'text', value: 'par-' },
			{ kind: 'text', value: 'tial' },
			{ kind: 'text', value: 'word' },
			{ kind: 'text', value: 'and' },
			{ kind: 'text', value: 'anot-' },
			{ kind: 'text', value: 'her' },
			{ kind: 'text', value: 'partial' },
			{ kind: 'text', value: 'word' },
		]);

		const reader = await createReader({
			parser: mockParser,
			inject: {
				storage: await createMockStorage(),
			},
		});

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(reader.context.nodesList.size).toBe(6);
		expect(reader.context.nodesList.get(0)?.value).toBe('partial');
		expect(reader.context.nodesList.get(1)?.value).toBe('word');
	});
});
