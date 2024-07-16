import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	type ILibreReaderStorage,
	type LibreReader,
	type LibreReaderNode,
	WPC_ID,
	createReader,
	tokenize,
} from '../../src/index.ts';
import type { SettingsEntry } from '../../src/settings.ts';
import { createMockStorage } from '../__mocks__/storage.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';

describe('goForward', () => {
	let mockStorage: ILibreReaderStorage;
	let nodes: LibreReaderNode[];
	let reader: LibreReader;
	let wpc: SettingsEntry;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		nodes = tokenize('The quick brown fox jumps over the lazy dog').map((word, index) => ({
			id: index,
			kind: 'text',
			value: word,
		}));

		reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		wpc = createMockWPC();
	});

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should go forward and not go beyond the last node', async () => {
		for (const node of nodes) {
			expect(reader.context.state.checkpoint).toBe(node.id);
			await reader.goForward();
		}

		// Try going forward again (checkpoint should not change)
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(8);

		// Try going forward multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			await reader.goForward();
		}
		expect(reader.context.state.checkpoint).toBe(8);
	});

	it('should handle different word per cycle values', async () => {
		await reader.settings.addEntry(wpc);

		await reader.settings.updateEntry(WPC_ID, { value: 3 });
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(3);
		await reader.goToStart();

		await reader.settings.updateEntry(WPC_ID, { value: 4 });
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(4);
		await reader.goToStart();

		await reader.settings.updateEntry(WPC_ID, { value: 5 });
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(5);
		await reader.goToStart();

		await reader.settings.updateEntry(WPC_ID, { value: 8 });
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(8);
		await reader.goToStart();
	});

	it('should handle edge case with WPC larger than remaining nodes', async () => {
		await reader.settings.addEntry(wpc);

		await reader.goToStart();

		// Set WPC to 20 (larger than remaining nodes)
		await reader.settings.updateEntry(WPC_ID, { value: 20 });
		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	it('should work with an empty node list', async () => {
		nodes = [];
		reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should work with a single node', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];
		reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);

		await reader.goForward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should emit a hook when the reader goes forward', async () => {
		const goForwardSpy = vi.fn();

		reader.hooks.on('navigation:goForward', goForwardSpy);

		await reader.goForward();

		expect(goForwardSpy).toHaveBeenCalledTimes(1);
	});
});
