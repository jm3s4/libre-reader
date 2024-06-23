import { type Mocked, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReaderParser, createReader } from '../src';
import { createMockParser } from './mocks/parser';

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

		expect(reader.ctx.state.nodesList.size).toBe(2);
		setTimeout(() => {
			expect(reader.ctx.state.hasLoadedAllNodes).toBe(true);
		});
	});

	it('should lazy load nodes if option `parser` is provided', async () => {
		const reader = createReader({ parser: mockParser });

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(reader.ctx.state.nodesList.size).toBe(5);

		for (const node of reader.ctx.state.nodesList.values()) {
			expect(node.id).toBeDefined();
		}

		setTimeout(() => {
			expect(reader.ctx.state.hasLoadedAllNodes).toBe(true);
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
		expect(reader.ctx.state.nodesList.size).toBe(6);
		expect(reader.ctx.state.nodesList.get(0)?.value).toBe('partial');
		expect(reader.ctx.state.nodesList.get(1)?.value).toBe('word');
	});
});
