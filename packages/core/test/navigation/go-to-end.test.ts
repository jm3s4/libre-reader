import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { LibreReaderNode } from '../../src/node.ts';
import type { LibreReader } from '../../src/reader.ts';
import { tokenize } from '../../src/tokenizer.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('goToEnd', () => {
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

	it('goes to the end of the node list', () => {
		reader.goToEnd();
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);

		// Try to go to the end multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goToEnd();
		}
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	it('works with an empty node list', async () => {
		nodes = [];

		const reader = await createMockReader({ nodes });

		reader.goToEnd();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = await createMockReader({ nodes });

		reader.goToEnd();
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);

		reader.goToEnd();
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	it('emits an event when the reader goes to the end', () => {
		const goToEndSpy = vi.fn();

		reader.events.on('navigation:goToEnd', goToEndSpy);

		reader.goToEnd();

		expect(goToEndSpy).toHaveBeenCalledTimes(1);
	});
});
