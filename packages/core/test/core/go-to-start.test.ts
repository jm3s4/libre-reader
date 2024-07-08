import { beforeEach, describe, expect, it } from 'vitest';
import { type LibreReaderNode, createReader } from '../../src';

describe('goToStart', () => {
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

	it('should go to the start of the node list', () => {
		const reader = createReader({ nodes });

		reader.context.update(() => ({ checkpoint: 8 }));

		reader.goToStart();
		expect(reader.context.snapshot.checkpoint).toBe(0);

		// Try to go to the start multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goToStart();
		}
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should work with an empty node list', () => {
		nodes = [];

		const reader = createReader({ nodes });

		reader.goToStart();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should work with a single node', () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];

		const reader = createReader({ nodes });

		reader.goToStart();
		expect(reader.context.snapshot.checkpoint).toBe(0);

		reader.goToStart();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});
});
