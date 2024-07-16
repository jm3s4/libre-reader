import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Control } from '../src/controls.ts';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

const testControl1Id = 'test-control-1';
const testControl2Id = 'test-control-2';
const testControl3Id = 'test-control-3';

describe('controls', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;
	let control1: Control;
	let control2: Control;
	let control3: Control;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		reader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});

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

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should add a control', () => {
		reader.controls.add(control1);

		expect(reader.controls.get(testControl1Id)).toEqual(control1);
	});

	it('should not add a control with the same id as another control', () => {
		reader.controls.add(control1);

		expect(() => reader.controls.add(control1)).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		reader.controls.add(control1);
		reader.controls.add(control2).before(testControl1Id);

		const controlIndex = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		reader.controls.add(control1);

		expect(() => reader.controls.add(control1).before(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should add a control after another control', () => {
		reader.controls.add(control1);
		reader.controls.add(control2).after(testControl1Id);

		const controlIndex = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		reader.controls.add(control1);

		expect(() => reader.controls.add(control1).after(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should update a setting', () => {
		reader.controls.add(control1);
		reader.controls.update(testControl1Id, { text: 'Updated Control Text' });
		expect(reader.controls.get(testControl1Id)?.text).toBe('Updated Control Text');
	});

	it('should remove a control', () => {
		reader.controls.add(control1);
		expect(reader.controls.get(testControl1Id)).toBeDefined();

		reader.controls.remove(testControl1Id);
		expect(reader.controls.get(testControl1Id)).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		reader.controls.add(control1);
		reader.controls.add(control2).after(testControl1Id);
		reader.controls.add(control3).after(testControl2Id);
		reader.controls.remove(testControl2Id);

		const controls = Array.from(reader.controls.getAll());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control3Index = controls.findIndex((ctrl) => ctrl.id === testControl3Id);

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl2Id).before(testControl1Id);

		const controlIndex = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		control1.position = 'right';

		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'left' });

		const movedControl = reader.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'center' });

		const movedControl = reader.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl2Id).before(testControl1Id, { newPosition: 'right' });

		const movedControl = reader.controls.get(testControl2Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl1Id).after(testControl2Id);

		const controlIndex = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = reader.controls.getAll().findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		control1.position = 'right';

		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'left' });

		const movedControl = reader.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'center' });

		const movedControl = reader.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.move(testControl1Id).after(testControl2Id, { newPosition: 'right' });

		const movedControl = reader.controls.get(testControl1Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		expect(() => reader.controls.move('nonexistentControl').before(testControl1Id)).toThrowError(/cannot find/gi);
	});

	it('should clear all controls', () => {
		reader.controls.add(control1);
		reader.controls.add(control2);
		reader.controls.add(control3);
		expect(reader.controls.getAll()).toHaveLength(3);

		reader.controls.clear();
		expect(reader.controls.getAll()).toHaveLength(0);
	});
});
