import { type Mocked, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader } from '../src/factory.ts';
import type { LibreReaderParser } from '../src/parser.ts';
import { createMockParser } from './mocks/parser.ts';

describe('LibreReader', () => {
	let mockParser: Mocked<LibreReaderParser>;

	beforeEach(() => {
		vi.useFakeTimers();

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

	it('should load nodes if option `nodes` is provided', () => {
		const reader = createReader({
			nodes: [
				{ id: 0, kind: 'text', value: 'Node 1' },
				{ id: 1, kind: 'text', value: 'Node 2' },
			],
		});

		expect(reader.context.nodesList.size).toBe(2);
		setTimeout(() => {
			expect(reader.context.snapshot.hasLoadedAllNodes).toBe(true);
		});
	});

	it('should lazy load nodes if option `parser` is provided', async () => {
		const reader = createReader({ parser: mockParser });

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(reader.context.nodesList.size).toBe(5);

		for (const node of reader.context.nodesList.values()) {
			expect(node.id).toBeDefined();
		}

		setTimeout(() => {
			expect(reader.context.snapshot.hasLoadedAllNodes).toBe(true);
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

		const reader = createReader({ parser: mockParser });

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(reader.context.nodesList.size).toBe(6);
		expect(reader.context.nodesList.get(0)?.value).toBe('partial');
		expect(reader.context.nodesList.get(1)?.value).toBe('word');
	});
});
