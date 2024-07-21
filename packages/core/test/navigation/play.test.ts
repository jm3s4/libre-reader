import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReader, type LibreReaderNode, WPC_ID, WPM_ID, tokenize } from '../../src/index.ts';
import { createMockReader } from '../__mocks__/reader.ts';
import { createMockTimer } from '../__mocks__/timer.ts';
import { createMockWPC } from '../__mocks__/wpc.ts';
import { createMockWPM } from '../__mocks__/wpm.ts';

describe('play', () => {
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

	it('sets `isPlaying` to `true` at the start', () => {
		reader.play({ timer: createMockTimer });
		expect(reader.context.state.isPlaying).toBe(true);
	});

	it('sets `isPlaying` to `false` at the end', async () => {
		const playPromise = reader.play({ timer: createMockTimer });

		expect(playPromise).resolves.toBe(true);

		await playPromise;

		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.isPlaying).toBe(false);
	});

	it('exits if the reader is already playing', () => {
		reader.context.update(() => ({ isPlaying: true }));

		const playPromise = reader.play({ timer: createMockTimer });

		expect(playPromise).resolves.toBe(false);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('emits an event when the reader starts playing', async () => {
		const playStartSpy = vi.fn();

		reader.events.on('navigation:play:start', playStartSpy);

		await reader.play({ timer: createMockTimer });

		expect(playStartSpy).toHaveBeenCalledTimes(1);
	});

	it('emits an event when the reader finishes playing', async () => {
		const playFinishSpy = vi.fn();

		reader.events.on('navigation:play:finish', playFinishSpy);

		await reader.play({ timer: createMockTimer });

		expect(playFinishSpy).toHaveBeenCalledTimes(1);
	});

	it('emits an event during each play iteration', async () => {
		const playIterationSpy = vi.fn();

		reader.events.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(playIterationSpy).toHaveBeenCalledTimes(nodes.length - 1);
	});

	it('traverses all nodes in the correct order', async () => {
		const traversedNodes: LibreReaderNode[] = [];

		const playStartSpy = vi.fn(() => {
			const node = reader.context.firstNode;
			node && traversedNodes.push(node);
		});

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);
		});

		reader.events.on('navigation:play:start', playStartSpy);
		reader.events.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(traversedNodes.length).toBe(nodes.length);
		expect(traversedNodes).toEqual(nodes);
	});

	it('handles an empty list of nodes correctly', async () => {
		nodes = [];

		const reader = await createMockReader({ nodes });

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('handles a single node correctly', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = await createMockReader({ nodes });

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(0);
	});

	it('stops playing if `isPlaying` becomes `false` abruptly during the loop', async () => {
		const playIterationSpy = vi.fn(() => {
			if (reader.context.currentNode?.id === 4) {
				reader.pause();
			}
		});

		reader.events.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.checkpoint).toBe(4);
		expect(reader.context.currentNode).toBe(nodes[4]);
		expect(reader.context.lastNode).not.toBe(reader.context.currentNode);
	});

	it('starts playing from a non-zero checkpoint', async () => {
		reader.context.update(() => ({ checkpoint: 3 }));

		const traversedNodes: LibreReaderNode[] = [];

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);
		});

		reader.events.on('navigation:play:iteration', playIterationSpy);

		await reader.play({ timer: createMockTimer });

		expect(reader.context.state.isFinished).toBe(true);
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
		expect(traversedNodes.length).toBe(5);
		expect(traversedNodes).not.toContain(nodes[0]);
		expect(traversedNodes).not.toContain(nodes[1]);
		expect(traversedNodes).not.toContain(nodes[2]);
	});

	it('starts playing from the start after finishing and manually resuming', async () => {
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

	it('pauses and resumes from the same checkpoint', async () => {
		// Pause
		const traversedNodes: LibreReaderNode[] = [];

		const playIterationSpy = vi.fn(() => {
			const node = reader.context.currentNode;
			node && traversedNodes.push(node);

			if (reader.context.currentNode?.id === 3) {
				reader.pause();
			}
		});

		reader.events.on('navigation:play:iteration', playIterationSpy);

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

		reader.events.on('navigation:play:iteration', playIterationResumeSpy);

		await reader.play({ timer: createMockTimer });

		expect(resumedNodes.length).toBe(5);
		expect(resumedNodes[0].id).toBe(4);
		expect(reader.context.state.isPlaying).toBe(false);
		expect(reader.context.state.checkpoint).toBe(nodes.length - 1);
	});

	describe('WPM and WPC settings', () => {
		it('adjusts play speed based on WPM setting', async () => {
			reader.settings.addEntry(createMockWPM());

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

		it('adjusts cycle behavior based on WPC setting', async () => {
			reader.settings.addEntry(createMockWPC());

			const timerSpy = vi.fn(createMockTimer);
			const playIterationSpy = vi.fn();

			reader.events.on('navigation:play:iteration', playIterationSpy);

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

		it('handles WPC larger than the number of nodes', async () => {
			reader.settings.addEntry(createMockWPC());

			const timerSpy = vi.fn(createMockTimer);
			const playIterationSpy = vi.fn();
			const playFinishSpy = vi.fn();

			reader.events.on('navigation:play:iteration', playIterationSpy);
			reader.events.on('navigation:play:finish', playFinishSpy);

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
