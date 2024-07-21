import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import type { LibreReader } from '../../src/reader.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('pause', () => {
	let nodes: LibreReaderNode[];
	let reader: LibreReader;

	beforeEach(async () => {
		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createMockReader({
			nodes,
			context: {
				initialState: {
					isPlaying: true,
					checkpoint: 2,
				},
			},
		});
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('sets isPlaying to false', () => {
		expect(reader.context.state.isPlaying).toBe(true);
		reader.pause();
		expect(reader.context.state.isPlaying).toBe(false);
	});

	it('emits an event when the reader is paused', () => {
		const pauseSpy = vi.fn();

		reader.events.on('navigation:pause', pauseSpy);

		reader.pause();

		expect(pauseSpy).toHaveBeenCalledTimes(1);
	});
});
