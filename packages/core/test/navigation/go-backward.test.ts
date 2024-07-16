import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	type ILibreReaderStorage,
	type LibreReader,
	type LibreReaderNode,
	type SettingsEntry,
	WPC_ID,
	createReader,
	tokenize,
} from '../../src/index.ts';
import { createMockStorage } from '../__mocks__/storage.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';

describe('goBackward', () => {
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

	it('should go backward and not go beyond the first node', async () => {
		await reader.goToEnd();

		for (let i = nodes.length - 1; i >= 0; i--) {
			expect(reader.context.state.checkpoint).toBe(i);
			await reader.goBackward();
		}

		// Try going back again (checkpoint should not change)
		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);

		// Try going back multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			await reader.goBackward();
		}
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should handle different words per cycle values', async () => {
		await reader.settings.addEntry(wpc);

		await reader.goToEnd();

		await reader.settings.updateEntry(WPC_ID, { value: 3 });
		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(5);
		await reader.goToEnd();

		await reader.settings.updateEntry(WPC_ID, { value: 4 });
		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(4);
		await reader.goToEnd();

		await reader.settings.updateEntry(WPC_ID, { value: 5 });
		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(3);
		await reader.goToEnd();

		await reader.settings.updateEntry(WPC_ID, { value: 8 });
		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);
		await reader.goToEnd();
	});

	it('should handle edge case with WPC larger than current checkpoint', async () => {
		await reader.settings.addEntry(wpc);

		await reader.goToEnd();

		// Set WPC to 20 (larger than current checkpoint)
		await reader.settings.updateEntry(WPC_ID, { value: 20 });
		await reader.goBackward();

		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should work with an empty node list', async () => {
		nodes = [];
		reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		await reader.goBackward();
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

		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);

		await reader.goBackward();
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should emit a hook when the reader goes backward', async () => {
		const goBackwardSpy = vi.fn();

		reader.hooks.on('navigation:goBackward', goBackwardSpy);

		await reader.goBackward();

		expect(goBackwardSpy).toHaveBeenCalledTimes(1);
	});
});
