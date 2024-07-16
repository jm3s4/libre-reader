import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import { type LibreReader, createReader } from '../../src/reader.ts';
import type { ILibreReaderStorage } from '../../src/storage.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockStorage } from '../__mocks__/storage.ts';

describe('togglePlay', () => {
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

	it('should toggle correctly between the play and pause states', () => {
		expect(reader.context.state.isPlaying).toBe(true);
		reader.togglePlay();

		expect(reader.context.state.isPlaying).toBe(false);
		reader.togglePlay();

		expect(reader.context.state.isPlaying).toBe(true);
		reader.togglePlay();
	});
});
