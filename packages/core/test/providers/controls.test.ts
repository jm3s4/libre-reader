import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Control } from '../../src/providers/controls.ts';
import type { LibreReader } from '../../src/reader.ts';
import { createMockReader } from '../__mocks__/reader.ts';

const testControl1Id = 'test-control-1';
const testControl2Id = 'test-control-2';
const testControl3Id = 'test-control-3';

describe('controls', () => {
	let reader: LibreReader;
	let control1: Control;
	let control2: Control;
	let control3: Control;

	beforeEach(async () => {
		reader = await createMockReader();

		control1 = {
			id: testControl1Id,
			type: 'button',
			position: 'left',
			text: 'Test 1',
			onClick: () => vi.fn(),
		};

		control2 = {
			id: testControl2Id,
			type: 'button',
			position: 'left',
			text: 'Test 2',
			onClick: () => vi.fn(),
		};

		control3 = {
			id: testControl3Id,
			type: 'button',
			position: 'left',
			text: 'Test 3',
			onClick: () => vi.fn(),
		};
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('adds a control', () => {
		reader.providers.controls.add(control1);

		expect(reader.providers.controls.get(testControl1Id)).toEqual(control1);
	});

	it('does not add a control with the same id as another control', () => {
		reader.providers.controls.add(control1);

		expect(() => reader.providers.controls.add(control1)).toThrowError(/already exists/g);
	});

	it('adds a control before another control', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2).before(testControl1Id);

		const controlIndex = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('does not add a control with the same id as another control when adding before', () => {
		reader.providers.controls.add(control1);

		expect(() => reader.providers.controls.add(control1).before(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('adds a control after another control', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2).after(testControl1Id);

		const controlIndex = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('does not add a control with the same id as another control when adding after', () => {
		reader.providers.controls.add(control1);

		expect(() => reader.providers.controls.add(control1).after(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('updates a setting', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.update(testControl1Id, { text: 'Updated Control Text' });
		expect(reader.providers.controls.get(testControl1Id)?.text).toBe('Updated Control Text');
	});

	it('removes a control', () => {
		reader.providers.controls.add(control1);
		expect(reader.providers.controls.get(testControl1Id)).toBeDefined();

		reader.providers.controls.remove(testControl1Id);
		expect(reader.providers.controls.get(testControl1Id)).toBeUndefined();
	});

	it('maintains the order of controls when a control is removed', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2).after(testControl1Id);
		reader.providers.controls.add(control3).after(testControl2Id);
		reader.providers.controls.remove(testControl2Id);

		const controls = Array.from(reader.providers.controls.getAll());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control3Index = controls.findIndex((ctrl) => ctrl.id === testControl3Id);

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('moves a control before another control', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl2Id).before(testControl1Id);

		const controlIndex = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('moves a control before another control with a new position of left', () => {
		control1.position = 'right';

		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'left' });

		const movedControl = reader.providers.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('moves a control before another control with a new position of center', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'center' });

		const movedControl = reader.providers.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('moves a control before another control with a new position of right', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'right' });

		const movedControl = reader.providers.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('moves a control after another control', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl1Id).after(testControl2Id);

		const controlIndex = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.providers.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('moves a control after another control with a new position of left', () => {
		control1.position = 'right';

		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'left' });

		const movedControl = reader.providers.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('moves a control after another control with a new position of center', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'center' });

		const movedControl = reader.providers.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('moves a control after another control with a new position of right', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'right' });

		const movedControl = reader.providers.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('throws an error if the control to be moved does not exist', () => {
		expect(() => reader.providers.controls.move('nonexistentControl').before(testControl1Id)).toThrowError(
			/cannot find/gi,
		);
	});

	it('clears all controls', () => {
		reader.providers.controls.add(control1);
		reader.providers.controls.add(control2);
		reader.providers.controls.add(control3);
		expect(reader.providers.controls.getAll()).toHaveLength(3);

		reader.providers.controls.clear();
		expect(reader.providers.controls.getAll()).toHaveLength(0);
	});
});
