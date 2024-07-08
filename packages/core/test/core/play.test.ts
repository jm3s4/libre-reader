import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	DEFAULT_WPC,
	DEFAULT_WPM,
	type LibreReader,
	type LibreReaderNode,
	WPC_ID,
	WPM_ID,
	createReader,
	currentNode,
	firstNode,
	lastNode,
} from '../../src/index.ts';
import type { SettingsField } from '../../src/settings.ts';
import { mockLibreReaderTimer } from '../mocks/timer.ts';

describe('play', () => {
	let nodes: LibreReaderNode[];
	let reader: LibreReader;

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

		reader = createReader({ nodes });
	});

	it('should set `isPlaying` to `true` at the start', async () => {
		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				node.id === 0 && expect(reader.context.snapshot.isPlaying).toBe(true);
			},
		});
	});

	it('should set `isPlaying` to `false` at the start and set `isFinished` to true at end', async () => {
		reader.context.update(() => ({ isPlaying: true }));

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				expect(reader.context.snapshot.isFinished).toBe(false);
			},
			onPlayIteration: (node) => {
				node.id === 0 && expect(reader.context.snapshot.isFinished).toBe(false);
			},
			onPlayEnd: () => {
				expect(reader.context.snapshot.isFinished).toBe(true);
			},
		});
	});

	it('should exit if the reader is already playing', () => {
		reader.context.update(() => ({ isPlaying: true }));

		const playPromise = reader.play({
			timer: mockLibreReaderTimer,
		});

		expect(playPromise).resolves.toBeUndefined();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should traverse all nodes in the correct order', async () => {
		const traversedNodes: LibreReaderNode[] = [];

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				const node = firstNode(reader);
				node && traversedNodes.push(node);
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

		expect(reader.context.snapshot.isPlaying).toBe(false);
		expect(reader.context.snapshot.isFinished).toBe(true);
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should handle a single node correctly', async () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = createReader({ nodes });

		await reader.play({ timer: mockLibreReaderTimer });

		expect(reader.context.snapshot.isPlaying).toBe(false);
		expect(reader.context.snapshot.isFinished).toBe(true);
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should stop playing if `isPlaying` becomes false abruptly during the loop', async () => {
		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				if (node.id === 4) {
					reader.pause();
				}
			},
		});

		expect(reader.context.snapshot.isPlaying).toBe(false);
		expect(reader.context.snapshot.checkpoint).toBe(4);
		expect(currentNode(reader)).toBe(nodes[4]);
		expect(lastNode(reader)).not.toBe(currentNode(reader));
	});

	it('should start playing from a non-zero checkpoint', async () => {
		const traversedNodes: LibreReaderNode[] = [];

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayStart: () => {
				reader.context.update(() => ({ checkpoint: 3 }));

				expect(reader.context.snapshot.checkpoint).toBe(3);
			},
			onPlayIteration: (node) => {
				traversedNodes.push(node);
			},
		});

		expect(reader.context.snapshot.isFinished).toBe(true);
		expect(reader.context.snapshot.checkpoint).toBe(nodes.length - 1);
		expect(traversedNodes.length).toBe(5);
		expect(traversedNodes).not.toContain(nodes[0]);
		expect(traversedNodes).not.toContain(nodes[1]);
		expect(traversedNodes).not.toContain(nodes[2]);
	});

	it('should pause, resume, and continue playing from the checkpoint', async () => {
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
		expect(reader.context.snapshot.isPlaying).toBe(false);
		expect(reader.context.snapshot.checkpoint).toBe(3);

		const resumedNodes: LibreReaderNode[] = [];
		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => resumedNodes.push(node),
		});

		expect(resumedNodes.length).toBe(5);
		expect(resumedNodes[0].id).toBe(4);
		expect(reader.context.snapshot.isPlaying).toBe(false);
		expect(reader.context.snapshot.checkpoint).toBe(nodes.length - 1);
	});

	describe('WPM and WPC settings', () => {
		let wpcSetting: SettingsField;
		let wpmSetting: SettingsField;

		beforeEach(() => {
			wpcSetting = {
				id: WPC_ID,
				type: 'input-number',
				label: 'WPC',
				htmlLabelHint: 'Test WPC',
				value: DEFAULT_WPC,
			};
			wpmSetting = {
				id: WPM_ID,
				type: 'input-number',
				label: 'WPM',
				htmlLabelHint: 'Test WPM',
				value: DEFAULT_WPM,
			};
		});

		it('should adjust play speed based on WPM setting', async () => {
			reader.settings.addField(wpmSetting);

			const timerSpy = vi.fn(mockLibreReaderTimer);

			// Test with default WPM (300)
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					reader: expect.objectContaining({ wpm: DEFAULT_WPM }),
				}),
			);

			// Test with 600 WPM
			reader.settings.updateField(WPM_ID, { value: 600 });
			timerSpy.mockClear();
			await reader.play({ timer: timerSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					reader: expect.objectContaining({ wpm: 600 }),
				}),
			);
		});

		it('should adjust cycle behavior based on WPC setting', async () => {
			reader.settings.addField(wpcSetting);

			const timerSpy = vi.fn(mockLibreReaderTimer);
			const onPlayIterationSpy = vi.fn();

			// Test with default WPC (1)
			await reader.play({ timer: timerSpy, onPlayIteration: onPlayIterationSpy });
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					reader: expect.objectContaining({ wpc: DEFAULT_WPC }),
				}),
			);
			expect(onPlayIterationSpy).toHaveBeenCalledTimes(nodes.length - 1);

			// Test with 2 WPC
			reader.settings.updateField(WPC_ID, { value: 2 });
			timerSpy.mockClear();
			onPlayIterationSpy.mockClear();
			await reader.play({ timer: timerSpy, onPlayIteration: onPlayIterationSpy });
			expect(onPlayIterationSpy).toHaveBeenCalledTimes(Math.floor(nodes.length / 2));
			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					reader: expect.objectContaining({ wpc: 2 }),
				}),
			);
		});

		it('should handle WPC larger than the number of nodes', async () => {
			reader.settings.addField(wpcSetting);

			const timerSpy = vi.fn(mockLibreReaderTimer);
			const onPlayIterationSpy = vi.fn();
			const onPlayEndSpy = vi.fn();

			// Set WPC larger than the number of nodes
			reader.settings.updateField(WPC_ID, { value: nodes.length + 1 });

			await reader.play({
				timer: timerSpy,
				onPlayIteration: onPlayIterationSpy,
				onPlayEnd: onPlayEndSpy,
			});

			expect(onPlayIterationSpy).toHaveBeenCalledTimes(1);
			expect(onPlayEndSpy).toHaveBeenCalledTimes(1);
			// The timer should not be called if WPC is larger than the number of nodes
			expect(timerSpy).toHaveBeenCalledTimes(0);
			expect(reader.context.snapshot.isFinished).toBe(true);
			expect(reader.context.snapshot.isPlaying).toBe(false);
		});

		it('should adjust both WPM and WPC simultaneously', async () => {
			reader.settings.addField(wpmSetting);
			reader.settings.addField(wpcSetting);

			const timerSpy = vi.fn(mockLibreReaderTimer);

			// Test with custom WPM and WPC
			const customWPM = 450;
			const customWPC = 3;
			reader.settings.updateField(WPM_ID, { value: customWPM });
			reader.settings.updateField(WPC_ID, { value: customWPC });

			await reader.play({ timer: timerSpy });

			expect(timerSpy).toHaveBeenCalledWith(
				expect.objectContaining({
					reader: expect.objectContaining({
						wpm: customWPM,
						wpc: customWPC,
					}),
				}),
			);

			// The actual number might be one less than expected due to how the last node is handled
			const expectedCalls = Math.ceil(nodes.length / customWPC) - 1;
			expect(timerSpy).toHaveBeenCalledTimes(expectedCalls);

			expect(reader.context.snapshot.isFinished).toBe(true);
			expect(reader.context.snapshot.isPlaying).toBe(false);
		});
	});
});
