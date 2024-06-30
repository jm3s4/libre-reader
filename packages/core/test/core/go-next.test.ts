import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_WPC, type LibreReader, type LibreReaderNode, WPC_ID, createReader } from '../../src';
import { type Parameter, withParameters } from '../../src/providers/parameters';

describe('goNext', () => {
	let nodes: LibreReaderNode[];
	let wpcParameter: Parameter;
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
		wpcParameter = {
			id: WPC_ID,
			type: 'number',
			label: 'WPC',
			htmlLabelHint: 'Test WPC',
			value: DEFAULT_WPC,
		};
		reader = createReader({ nodes, providers: [withParameters()] });
	});

	it('should go forward and not go beyond the last node', () => {
		for (const node of nodes) {
			expect(reader.ctx.snapshot.checkpoint).toBe(node.id);
			reader.goNext();
		}

		// Try to go forward again (checkpoint should not change)
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(8);

		// Try to go forward multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goNext();
		}
		expect(reader.ctx.snapshot.checkpoint).toBe(8);
	});

	it('should handle different wordsPerCycle (WPC) values', () => {
		reader.api.parameters?.addParameter(wpcParameter);

		// Test with WPC = 3
		reader.api.parameters?.updateParameter(WPC_ID, { value: 3 });
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(3);
		reader.ctx.update((state) => ({ ...state, checkpoint: 0 }));

		// Test with WPC = 4
		reader.api.parameters?.updateParameter(WPC_ID, { value: 4 });
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(4);
		reader.ctx.update((state) => ({ ...state, checkpoint: 0 }));

		// Test with WPC = 5
		reader.api.parameters?.updateParameter(WPC_ID, { value: 5 });
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(5);
		reader.ctx.update((state) => ({ ...state, checkpoint: 0 }));

		// Test with WPC = 8
		reader.api.parameters?.updateParameter(WPC_ID, { value: 8 });
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(8);
		reader.ctx.update((state) => ({ ...state, checkpoint: 0 }));
	});

	it('should handle edge case with WPC larger than remaining nodes', () => {
		reader.api.parameters?.addParameter(wpcParameter);

		// Move to node 6
		for (let i = 0; i < 6; i++) {
			reader.goNext();
		}
		expect(reader.ctx.snapshot.checkpoint).toBe(6);

		// Set WPC to 10 (larger than remaining nodes)
		reader.api.parameters?.updateParameter(WPC_ID, { value: 10 });
		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(8);
	});

	it('should work with an empty node list', () => {
		nodes = [];
		reader = createReader({ nodes });
		reader.goNext();

		expect(reader.ctx.snapshot.checkpoint).toBe(0);
	});

	it('should work with a single node', () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];
		reader = createReader({ nodes });

		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(0);

		reader.goNext();
		expect(reader.ctx.snapshot.checkpoint).toBe(0);
	});
});
