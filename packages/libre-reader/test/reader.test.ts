import { type Mocked, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderOptions, LibreReaderParser } from '../src';
import type { LibreReaderContext } from '../src/context';
import { LibreReader } from '../src/reader';
import { createMockContext } from './mocks/context';
import { createMockParser } from './mocks/parser';

describe('LibreReader', () => {
	let mockContext: Mocked<LibreReaderContext>;
	let mockParser: Mocked<LibreReaderParser>;

	beforeEach(() => {
		vi.useFakeTimers();

		mockContext = createMockContext();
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
		const options: LibreReaderOptions = {
			context: mockContext,
			nodes: [
				{ id: 0, kind: 'text', value: 'Node 1' },
				{ id: 1, kind: 'text', value: 'Node 2' },
			],
		};

		const reader = new LibreReader(options);

		expect(reader.ctx).toBe(mockContext);
		expect(mockContext.state.nodesList.size).toBe(2);
		setTimeout(() => {
			expect(mockContext.state.hasLoadedAllNodes).toBe(true);
		});
	});

	it('should lazy load nodes if option `parser` is provided', async () => {
		const options: LibreReaderOptions = {
			context: mockContext,
			parser: mockParser,
		};

		new LibreReader(options);

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(mockContext.state.nodesList.size).toBe(5);

		for (const node of mockContext.state.nodesList.values()) {
			expect(node.id).toBeDefined();
		}

		setTimeout(() => {
			expect(mockContext.state.hasLoadedAllNodes).toBe(true);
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

		const options: LibreReaderOptions = {
			context: mockContext,
			parser: mockParser,
		};

		new LibreReader(options);

		await vi.runAllTimersAsync();

		expect(mockParser.getNode).toHaveBeenCalled();
		expect(mockContext.state.nodesList.size).toBe(6);
		expect(mockContext.state.nodesList.get(0)?.value).toBe('partial');
		expect(mockContext.state.nodesList.get(1)?.value).toBe('word');
	});
});
