import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	type ILibreReaderStorage,
	type LibreReader,
	type LibreReaderNode,
	type SettingsEntry,
	WPC_ID,
	WPM_ID,
	createReader,
	tokenize,
} from '../../src/index.ts';
import { createMockStorage } from '../__mocks__/storage.ts';
import { createMockTimer } from '../__mocks__/timer.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';
import { createMockWPM } from '../__mocks__/wpm.ts';

describe('play', () => {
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
			inject: {
				storage: mockStorage,
			},
		});
	});

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should set `isPlaying` to `true` at the start', () => {
		reader.play({ timer: createMockTimer });
		expect(reader.context.state.isPlaying).toBe(true);
	});

	it('should set `isPlaying` to `false` at the end', async () => {
		const playPromise = reader.play({ timer: createMockTimer });

		expect(playPromise).resolves.toBe(true);

		await playPromise;

		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.isPlaying).toBe(false);
	});

	it('should exit if the reader is already playing', () => {
		reader.context.update(() => ({ isPlaying: true }));

		const playPromise = reader.play({ timer: createMockTimer });

		expect(playPromise).resolves.toBe(false);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should emit a hook when the reader starts playing', async () => {
		const playStartSpy = vi.fn();

		reader.hooks.on('navigation:play:start', playStartSpy);

		await reader.play({ timer: createMockTimer });

		expect(playStartSpy).toHaveBeenCalledTimes(1);
	});

	it('should emit a hook when the reader finishes playing', async () => {
		const playFinishSpy = vi.fn();

		reader.hooks.on('navigation:play:finish', playFinishSpy);

		await reader.play({ timer: createMockTimer });

		expect(playFinishSpy).toHaveBeenCalledTimes(1);
	});

	it('should emit a hook during each play iteration', async () => {
		const playIterationSpy = vi.fn();

		reader.hooks.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(playIterationSpy).toHaveBeenCalledTimes(nodes.length - 1);
	});

	it('should traverse all nodes in the correct order', async () => {
		const traversedNodes: LibreReaderNode[] = [];

		const playStartSpy = vi.fn(() => {
			const node = reader.context.firstNode;
			node && traversedNodes.push(node);
		});

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);
		});

		reader.hooks.on('navigation:play:start', playStartSpy);
		reader.hooks.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(traversedNodes.length).toBe(nodes.length);
		expect(traversedNodes).toEqual(nodes);
	});

	it('should handle an empty list of nodes correctly', async () => {
		nodes = [];

		const reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should handle a single node correctly', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = await createReader({
			nodes,
			inject: {
				storage: mockStorage,
			},
		});

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('should stop playing if `isPlaying` becomes `false` abruptly during the loop', async () => {
		const playIterationSpy = vi.fn(() => {
			if (reader.context.currentNode?.id === 4) {
				reader.pause();
			}
		});

		reader.hooks.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.checkpoint).toBe(4);
		expect(reader.context.currentNode).toBe(nodes[4]);
		expect(reader.context.lastNode).not.toBe(reader.context.currentNode);
	});

	it('should start playing from a non-zero checkpoint', async () => {
		reader.context.update(() => ({ checkpoint: 3 }));

		const traversedNodes: LibreReaderNode[] = [];

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);
		});

		reader.hooks.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
		expect(traversedNodes.length).toBe(5);
		expect(traversedNodes).not.toContain(nodes[0]);
		expect(traversedNodes).not.toContain(nodes[1]);
		expect(traversedNodes).not.toContain(nodes[2]);
	});

	it('should start playing from the start after finishing and resuming', async () => {
		reader.context.update(() => ({
			isFinished: true,
			isPlaying: false,
			checkpoint: nodes.length - 1,
		}));

		reader.play({ timer: createMockTimer });

		expect(reader.context.state.isFinished).toBe(false);
		expect(reader.context.state.isPlaying).toBe(true);
		expect(reader.context.state.checkpoint).toBe(0);
		expect(reader.context.currentNode).toBe(nodes[0]);
	});

	it('should pause and resume from the same checkpoint', async () => {
		// Pause
		const traversedNodes: LibreReaderNode[] = [];

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);

			if (reader.context.currentNode?.id === 3) {
				reader.pause();
			}
		});

		reader.hooks.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(traversedNodes.length).toBe(3);
		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.checkpoint).toBe(3);

		// Resume
		const resumedNodes: LibreReaderNode[] = [];

		const playIterationResumeSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && resumedNodes.push(node);
		});

		reader.hooks.on('navigation:play:iteration', playIterationResumeSpy);

		await reader.play({ timer: createMockTimer });

		expect(resumedNodes.length).toBe(5);
		expect(resumedNodes[0].id).toBe(4);
		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	describe('WPM and WPC settings', () => {
		let wpc: SettingsEntry;
		let wpm: SettingsEntry;

		beforeEach(() => {
			wpc = createMockWPC();
			wpm = createMockWPM();
		});

		it('should adjust play speed based on WPM setting', async () => {
			reader.settings.addEntry(wpm);

			const timerSpy = vi.fn(createMockTimer);

			// Test with 300 WPM (default)
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					context: expect.objectContaining({ wordsPerMinute: 300 }),
				}),
			);

			// Test with 600 WPM
			reader.settings.updateEntry(WPM_ID, { value: 600 });
			timerSpy.mockClear();
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					context: expect.objectContaining({ wordsPerMinute: 600 }),
				}),
			);
		});

		it('should adjust cycle behavior based on WPC setting', async () => {
			reader.settings.addEntry(wpc);

			const timerSpy = vi.fn(createMockTimer);
			const playIterationSpy = vi.fn();

			reader.hooks.on('navigation:play:iteration', playIterationSpy);

			// Test with 1 WPC (default)
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					context: expect.objectContaining({ wordsPerCycle: 1 }),
				}),
			);
			expect(playIterationSpy).toHaveBeenCalledTimes(nodes.length - 1);

			// Test with 2 WPC
			reader.settings.updateEntry(WPC_ID, { value: 2 });
			timerSpy.mockClear();
			playIterationSpy.mockClear();
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					context: expect.objectContaining({ wordsPerCycle: 2 }),
				}),
			);
			expect(playIterationSpy).toHaveBeenCalledTimes(Math.floor(nodes.length / 2));
		});

		it('should handle WPC larger than the number of nodes', async () => {
			reader.settings.addEntry(wpc);

			const timerSpy = vi.fn(createMockTimer);
			const playIterationSpy = vi.fn();
			const playFinishSpy = vi.fn();

			reader.hooks.on('navigation:play:iteration', playIterationSpy);
			reader.hooks.on('navigation:play:finish', playFinishSpy);

			// Set WPC larger than the number of nodes
			reader.settings.updateEntry(WPC_ID, { value: nodes.length + 1 });

			await reader.play({ timer: timerSpy });

			expect(playIterationSpy).toHaveBeenCalledTimes(1);
			expect(playFinishSpy).toHaveBeenCalledTimes(1);
			// The timer should not be called if WPC is larger than the number of nodes
			expect(timerSpy).toHaveBeenCalledTimes(0);
			expect(reader.context.state.isFinished).toBe(true);
			expect(reader.context.state.isPlaying).toBe(false);
		});
	});
});
