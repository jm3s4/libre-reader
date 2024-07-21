import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReader, type LibreReaderNode, WPC_ID, tokenize } from '../../src/index.ts';
import { createMockReader } from '../__mocks__/reader.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';

describe('goForward', () => {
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

	it('goes forward and does not go beyond the last node', () => {
		for (const node of nodes) {
			expect(reader.context.state.checkpoint).toBe(node.id);
			reader.goForward();
		}

		// Try going forward again (checkpoint should not change)
		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(8);

		// Try going forward multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goForward();
		}
		expect(reader.context.state.checkpoint).toBe(8);
	});

	it('handles different word per cycle values', () => {
		reader.settings.addEntry(createMockWPC(3));

		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(3);
		reader.goToStart();

		reader.settings.updateEntry(WPC_ID, { value: 4 });
		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(4);
		reader.goToStart();

		reader.settings.updateEntry(WPC_ID, { value: 5 });
		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(5);
		reader.goToStart();

		reader.settings.updateEntry(WPC_ID, { value: 8 });
		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(8);
		reader.goToStart();
	});

	it('handles edge case with WPC larger than remaining nodes', () => {
		reader.settings.addEntry(createMockWPC());

		reader.goToStart();

		// Set WPC to 20 (larger than remaining nodes)
		reader.settings.updateEntry(WPC_ID, { value: 20 });
		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	it('works with an empty node list', async () => {
		nodes = [];
		reader = await createMockReader({ nodes });

		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];
		reader = await createMockReader({ nodes });

		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);

		reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('emits an event when the reader goes forward', () => {
		const goForwardSpy = vi.fn();

		reader.events.on('navigation:goForward', goForwardSpy);

		reader.goForward();

		expect(goForwardSpy).toHaveBeenCalledTimes(1);
	});
});
