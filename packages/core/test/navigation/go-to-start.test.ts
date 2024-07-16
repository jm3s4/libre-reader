import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import { type LibreReader, createReader } from '../../src/reader.ts';
import type { ILibreReaderStorage } from '../../src/storage.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockStorage } from '../__mocks__/storage.ts';

describe('goToStart', () => {
	let mockStorage: ILibreReaderStorage;
	let nodes: LibreReaderNode[];
	let reader: LibreReader;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createReader({
			nodes,
			context: {
				initialState: {
					checkpoint: nodes.length - 1,
				},
			},
			inject: {
				storage: mockStorage,
			},
		});
	});

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should go to the start of the node list', async () => {
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);

		await reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);

		// Try to go to the start multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goToStart();
		}
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should work with an empty node list', async () => {
		nodes = [];

		const reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should work with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should emit a hook when the reader goes to the start', async () => {
		const goToStartSpy = vi.fn();

		reader.hooks.on('navigation:goToStart', goToStartSpy);

		await reader.goToStart();

		expect(goToStartSpy).toHaveBeenCalledTimes(1);
	});
});
