import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_WPC, type LibreReader, type LibreReaderNode, WPC_ID, createReader } from '../../src/index.ts';
import type { SettingsField } from '../../src/settings.ts';

describe('goBack', () => {
	let nodes: LibreReaderNode[];
	let wpcSetting: SettingsField;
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
		wpcSetting = {
			id: WPC_ID,
			type: 'input-number',
			label: 'WPC',
			htmlLabelHint: 'Test WPC',
			value: DEFAULT_WPC,
		};
		reader = createReader({ nodes });
	});

	it('should go back and not go beyond the first node', () => {
		// Start at the end
		reader.context.update(() => ({ checkpoint: 8 }));

		for (let i = nodes.length - 1; i >= 0; i--) {
			expect(reader.context.snapshot.checkpoint).toBe(i);
			reader.goBack();
		}

		// Try to go back again (checkpoint should not change)
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);

		// Try to go back multiple times (checkpoint should not change)
		for (let i = 0; i < 10; i++) {
			reader.goBack();
		}
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should handle different wordsPerCycle (WPC) values', () => {
		reader.settings.addField(wpcSetting);

		// Start at the end
		reader.context.update(() => ({ checkpoint: 8 }));

		// Test with WPC = 3
		reader.settings.updateField(WPC_ID, { value: 3 });
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(5);
		reader.context.update(() => ({ checkpoint: 8 }));

		// Test with WPC = 4
		reader.settings.updateField(WPC_ID, { value: 4 });
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(4);
		reader.context.update(() => ({ checkpoint: 8 }));

		// Test with WPC = 5
		reader.settings.updateField(WPC_ID, { value: 5 });
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(3);
		reader.context.update(() => ({ checkpoint: 8 }));

		// Test with WPC = 8
		reader.settings.updateField(WPC_ID, { value: 8 });
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should handle edge case with WPC larger than current checkpoint', () => {
		reader.settings.addField(wpcSetting);

		// Move to node 3
		reader.context.update(() => ({ checkpoint: 3 }));

		// Set WPC to 10 (larger than current checkpoint)
		reader.settings.updateField(WPC_ID, { value: 10 });
		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should work with an empty node list', () => {
		nodes = [];
		reader = createReader({ nodes });

		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});

	it('should work with a single node', () => {
		nodes = [{ id: 0, kind: 'text', value: 'Single' }];
		reader = createReader({ nodes });

		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);

		reader.goBack();
		expect(reader.context.snapshot.checkpoint).toBe(0);
	});
});
