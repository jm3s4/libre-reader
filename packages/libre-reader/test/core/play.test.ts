import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	DEFAULT_WPC,
	DEFAULT_WPM,
	type LibreReaderNode,
	type Parameter,
	WPC_ID,
	WPM_ID,
	createReader,
} from '../../src';
import { mockLibreReaderTimer } from '../mocks/timer';

describe('play', () => {
	let nodes: LibreReaderNode[];

	beforeEach(() => {
		nodes = [
			{ id: 0, kind: 'text', value: 'The' },
			{ id: 1, kind: 'text', value: 'quick' },
			{ id: 2, kind: 'text', value: 'brown' },
			{ id: 3, kind: 'text', value: 'fox' },
			{ id: 4, kind: 'text', value: 'jumps' },
			{ id: 5, kind: 'text', value: 'over' },
			{ id: 6, kind: 'text', value: 'the' },
			{ id: 7, kind: 'text', value: 'lazy' },
			{ id: 8, kind: 'text', value: 'dog.' },
		];
	});

	it('should set `isPlaying` to `true` at the start', async () => {
		const reader = createReader({ nodes });

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				node.id === 0 && expect(reader.ctx.state.isPlaying).toBe(true);
			},
		});
	});

	it('should set `isPlaying` to `false` at the start and set `isFinished` to true at end', async () => {
		const reader = createReader({ nodes });

		reader.ctx.update((state) => ({ ...state, isPlaying: true }));

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				expect(reader.ctx.state.isFinished).toBe(false);
			},
			onPlayIteration: (node) => {
				node.id === 0 && expect(reader.ctx.state.isFinished).toBe(false);
			},
			onPlayEnd: () => {
				expect(reader.ctx.state.isFinished).toBe(true);
			},
		});
	});

	it('should exit if the reader is already playing', () => {
		const reader = createReader({ nodes });

		reader.ctx.update((state) => ({ ...state, isPlaying: true }));

		const playPromise = reader.play({
			timer: mockLibreReaderTimer,
		});

		expect(playPromise).resolves.toBeUndefined();
		expect(reader.ctx.state.checkpoint).toBe(0);
	});

	it('should traverse all nodes in the correct order', async () => {
		const reader = createReader({ nodes });

		const traversedNodes: LibreReaderNode[] = [];

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				reader.ctx.firstNode && traversedNodes.push(reader.ctx.firstNode);
			},
			onPlayIteration: (node) => {
				traversedNodes.push(node);
			},
		});

		expect(traversedNodes.length).toBe(nodes.length);
		expect(traversedNodes).toEqual(nodes);
	});

	it('should handle an empty list of nodes correctly', async () => {
		nodes = [];

		const reader = createReader({ nodes });

		await reader.play({ timer: mockLibreReaderTimer });

		expect(reader.ctx.state.isPlaying).toBe(false);
		expect(reader.ctx.state.isFinished).toBe(true);
		expect(reader.ctx.state.checkpoint).toBe(0);
	});

	it('should handle a single node correctly', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = createReader({ nodes });

		await reader.play({ timer: mockLibreReaderTimer });

		expect(reader.ctx.state.isPlaying).toBe(false);
		expect(reader.ctx.state.isFinished).toBe(true);
		expect(reader.ctx.state.checkpoint).toBe(0);
	});

	it('should stop playing if `isPlaying` becomes false abruptly during the loop', async () => {
		const reader = createReader({ nodes });

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				if (node.id === 4) {
					reader.pause();
				}
			},
		});

		expect(reader.ctx.state.isPlaying).toBe(false);
		expect(reader.ctx.state.checkpoint).toBe(4);
		expect(reader.ctx.currentNode).toBe(nodes[4]);
		expect(reader.ctx.lastNode).not.toBe(reader.ctx.currentNode);
	});

	it('should start playing from a non-zero checkpoint', async () => {
		const reader = createReader({ nodes });

		const traversedNodes: LibreReaderNode[] = [];

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				reader.ctx.update((state) => ({ ...state, checkpoint: 3 }));

				expect(reader.ctx.state.checkpoint).toBe(3);
			},
			onPlayIteration: (node) => {
				traversedNodes.push(node);
			},
		});

		expect(reader.ctx.state.isFinished).toBe(true);
		expect(reader.ctx.state.checkpoint).toBe(nodes.length - 1);
		expect(traversedNodes.length).toBe(5);
		expect(traversedNodes).not.toContain(nodes[0]);
		expect(traversedNodes).not.toContain(nodes[1]);
		expect(traversedNodes).not.toContain(nodes[2]);
	});

	it('should pause, resume, and continue playing from the checkpoint', async () => {
		const reader = createReader({ nodes });

		const traversedNodes: LibreReaderNode[] = [];

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				traversedNodes.push(node);
				if (node.id === 3) {
					reader.pause();
				}
			},
		});
		expect(traversedNodes.length).toBe(3);
		expect(reader.ctx.state.isPlaying).toBe(false);
		expect(reader.ctx.state.checkpoint).toBe(3);

		const resumedNodes: LibreReaderNode[] = [];
		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => resumedNodes.push(node),
		});

		expect(resumedNodes.length).toBe(5);
		expect(resumedNodes[0].id).toBe(4);
		expect(reader.ctx.state.isPlaying).toBe(false);
		expect(reader.ctx.state.checkpoint).toBe(nodes.length - 1);
	});

	describe('WPM and WPC parameters', () => {
		let wpcParameter: Parameter;
		let wpmParameter: Parameter;

		beforeEach(() => {
			wpcParameter = {
				id: WPC_ID,
				type: 'number',
				label: 'WPC',
				labelInfoHTML: 'Test WPC',
				value: DEFAULT_WPC,
			};
			wpmParameter = {
				id: WPM_ID,
				type: 'number',
				label: 'WPM',
				labelInfoHTML: 'Test WPM',
				value: DEFAULT_WPM,
			};
		});

		it('should adjust play speed based on WPM parameter', async () => {
			const reader = createReader({ nodes });
			reader.ctx.providers.parameters.addParameter(wpmParameter);

			const timerSpy = vi.fn(mockLibreReaderTimer);

			// Test with default WPM (300)
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(expect.objectContaining({ wpm: DEFAULT_WPM }));

			// Test with 600 WPM
			reader.ctx.providers.parameters.updateParameter(WPM_ID, { value: 600 });
			timerSpy.mockClear();
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(expect.objectContaining({ wpm: 600 }));
		});

		it('should adjust cycle behavior based on WPC parameter', async () => {
			const reader = createReader({ nodes });
			reader.ctx.providers.parameters.addParameter(wpcParameter);

			const timerSpy = vi.fn(mockLibreReaderTimer);
			const onPlayIterationSpy = vi.fn();

			// Test with default WPC (1)
			await reader.play({ timer: timerSpy, onPlayIteration: onPlayIterationSpy });
			expect(timerSpy).toHaveBeenCalledWith(expect.objectContaining({ wpc: DEFAULT_WPC }));
			expect(onPlayIterationSpy).toHaveBeenCalledTimes(nodes.length - 1);

			// Test with 2 WPC
			reader.ctx.providers.parameters.updateParameter(WPC_ID, { value: 2 });
			timerSpy.mockClear();
			onPlayIterationSpy.mockClear();
			await reader.play({ timer: timerSpy, onPlayIteration: onPlayIterationSpy });
			expect(onPlayIterationSpy).toHaveBeenCalledTimes(Math.floor(nodes.length / 2));
			expect(timerSpy).toHaveBeenCalledWith(expect.objectContaining({ wpc: 2 }));
		});

		it('should handle WPC larger than the number of nodes', async () => {
			const reader = createReader({ nodes });
			reader.ctx.providers.parameters.addParameter(wpcParameter);

			const timerSpy = vi.fn(mockLibreReaderTimer);
			const onPlayIterationSpy = vi.fn();
			const onPlayEndSpy = vi.fn();

			// Set WPC larger than the number of nodes
			reader.ctx.providers.parameters.updateParameter(WPC_ID, { value: nodes.length + 1 });

			await reader.play({
				timer: timerSpy,
				onPlayIteration: onPlayIterationSpy,
				onPlayEnd: onPlayEndSpy,
			});

			expect(onPlayIterationSpy).toHaveBeenCalledTimes(1);
			expect(onPlayEndSpy).toHaveBeenCalledTimes(1);
			expect(timerSpy).toHaveBeenCalledWith(expect.objectContaining({ wpc: nodes.length + 1 }));
		});

		it('should adjust both WPM and WPC simultaneously', async () => {
			const reader = createReader({ nodes });
			reader.ctx.providers.parameters.addParameter(wpmParameter);
			reader.ctx.providers.parameters.addParameter(wpcParameter);

			const timerSpy = vi.fn(mockLibreReaderTimer);

			// Test with custom WPM and WPC
			const customWPM = 450;
			const customWPC = 3;
			reader.ctx.providers.parameters.updateParameter(WPM_ID, { value: customWPM });
			reader.ctx.providers.parameters.updateParameter(WPC_ID, { value: customWPC });

			await reader.play({ timer: timerSpy });

			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					wpm: customWPM,
					wpc: customWPC,
				}),
			);

			// Check the number of timer calls
			expect(timerSpy).toHaveBeenCalledTimes(Math.ceil(nodes.length / customWPC));
		});
	});
});
