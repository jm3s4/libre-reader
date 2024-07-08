import { beforeEach, describe, expect, it } from 'vitest';
import { type LibreReaderNode, createReader } from '../../src';
import { mockLibreReaderTimer } from '../mocks/timer';

describe('pause', () => {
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

	it('should pause in the middle of the play loop', async () => {
		const reader = createReader({ nodes });

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				if (node.id === 4) {
					reader.pause();
				}
			},
		});

		expect(reader.context.snapshot.isPlaying).toBe(false);
	});

	it('should pause immediately when called at the beginning of playback', async () => {
		const reader = createReader({ nodes });

		const playPromise = reader.play({ timer: mockLibreReaderTimer });
		reader.pause();

		await playPromise;
		expect(reader.context.snapshot.isPlaying).toBe(false);
	});

	it('should pause after a specified delay', async () => {
		const reader = createReader({ nodes });
		const delayMs = 100;

		reader.play({ timer: mockLibreReaderTimer });
		setTimeout(() => reader.pause(), delayMs);

		await new Promise((resolve) => setTimeout(resolve, delayMs + 100)); // Wait a bit longer than the delay
		expect(reader.context.snapshot.isPlaying).toBe(false);
	});

	it('should resume from the correct checkpoint after pause and play', async () => {
		const reader = createReader({ nodes });

		let isResumed = false;

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: (node) => {
				if (node.id === 3) {
					reader.pause();
				}
			},
		});

		expect(reader.context.snapshot.checkpoint).toBe(3);
		expect(reader.context.snapshot.isPlaying).toBe(false);

		await reader.play({
			timer: mockLibreReaderTimer,
			onPlayIteration: () => {
				if (!isResumed) {
					expect(reader.context.snapshot.checkpoint).toBe(4);
					expect(reader.context.snapshot.isPlaying).toBe(true);
				}

				isResumed = true;
			},
		});
	});
});
