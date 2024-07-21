import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import type { LibreReader } from '../../src/reader.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('togglePlay', () => {
	let nodes: LibreReaderNode[];
	let reader: LibreReader;

	beforeEach(async () => {
		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createMockReader({ nodes });
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('toggles correctly between the play and pause states', () => {
		expect(reader.context.state.isPlaying).toBe(false);

		reader.togglePlay();
		expect(reader.context.state.isPlaying).toBe(true);

		reader.togglePlay();
		expect(reader.context.state.isPlaying).toBe(false);

		reader.togglePlay();
		expect(reader.context.state.isPlaying).toBe(true);
	});
});
