import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import type { LibreReader } from '../../src/reader.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('goToStart', () => {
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
					checkpoint: nodes.length - 1,
				},
			},
		});
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('goes to the start of the node list', () => {
		reader.context.update(() => ({ checkpoint: nodes.length - 1 }));

		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);

		// Try to go to the start multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goToStart();
		}
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with an empty node list', async () => {
		nodes = [];

		const reader = await createMockReader({ nodes });

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = await createMockReader({ nodes });

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);

		reader.goToStart();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('emits an event when the reader goes to the start', () => {
		const goToStartSpy = vi.fn();

		reader.events.on('navigation:goToStart', goToStartSpy);

		reader.goToStart();

		expect(goToStartSpy).toHaveBeenCalledTimes(1);
	});
});
