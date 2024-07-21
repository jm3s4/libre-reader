import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReader, type LibreReaderNode, WPC_ID, tokenize } from '../../src/index.ts';
import { createMockReader } from '../__mocks__/reader.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';

describe('goBackward', () => {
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

	it('goes backward and does not go beyond the first node', () => {
		reader.goToEnd();

		for (let i = nodes.length - 1; i >= 0; i--) {
			expect(reader.context.state.checkpoint).toBe(i);
			reader.goBackward();
		}

		// Try going back again (checkpoint should not change)
		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);

		// Try going back multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goBackward();
		}
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('handles different words per cycle values', () => {
		reader.settings.addEntry(createMockWPC());

		reader.goToEnd();

		reader.settings.updateEntry(WPC_ID, { value: 3 });
		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(5);
		reader.goToEnd();

		reader.settings.updateEntry(WPC_ID, { value: 4 });
		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(4);
		reader.goToEnd();

		reader.settings.updateEntry(WPC_ID, { value: 5 });
		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(3);
		reader.goToEnd();

		reader.settings.updateEntry(WPC_ID, { value: 8 });
		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);
		reader.goToEnd();
	});

	it('handles edge case with WPC larger than current checkpoint', () => {
		reader.settings.addEntry(createMockWPC());

		reader.goToEnd();

		// Set WPC to 20 (larger than current checkpoint)
		reader.settings.updateEntry(WPC_ID, { value: 20 });
		reader.goBackward();

		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with an empty node list', async () => {
		nodes = [];
		reader = await createMockReader({ nodes });

		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('works with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];
		reader = await createMockReader({ nodes });

		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);

		reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('emits an event when the reader goes backward', () => {
		const goBackwardSpy = vi.fn();

		reader.events.on('navigation:goBackward', goBackwardSpy);

		reader.goBackward();

		expect(goBackwardSpy).toHaveBeenCalledTimes(1);
	});
});
