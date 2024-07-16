import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import { type LibreReader, createReader } from '../../src/reader.ts';
import type { ILibreReaderStorage } from '../../src/storage.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockStorage } from '../__mocks__/storage.ts';

describe('pause', () => {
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
					isPlaying: true,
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

	it('should set isPlaying to false', async () => {
		expect(reader.context.state.isPlaying).toBe(true);
		await reader.pause();
		expect(reader.context.state.isPlaying).toBe(false);
	});

	it('should emit a hook when the reader is paused', async () => {
		const pauseSpy = vi.fn();

		reader.hooks.on('navigation:pause', pauseSpy);

		await reader.pause();

		expect(pauseSpy).toHaveBeenCalledTimes(1);
	});
});
