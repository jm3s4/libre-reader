import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Control, ControlsEnhancer, withControls } from '../../src/enhancers/controls.ts';
import { createReader } from '../../src/factory.ts';
import type { LibreReader } from '../../src/reader.ts';

const testControl1Id = 'test-control-1';
const testControl2Id = 'test-control-2';
const testControl3Id = 'test-control-3';

describe('ControlsEnhancer', () => {
	let reader: LibreReader;
	let enhancer: ControlsEnhancer;
	let control1: Control;
	let control2: Control;
	let control3: Control;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

		enhancer = new ControlsEnhancer();

		control1 = {
			id: testControl1Id,
			type: 'button',
			variant: 'ghost',
			position: 'left',
			text: 'Test 1',
			onClick: () => vi.fn(),
		};

		control2 = {
			id: testControl2Id,
			type: 'button',
			variant: 'ghost',
			position: 'left',
			text: 'Test 2',
			onClick: () => vi.fn(),
		};

		control3 = {
			id: testControl3Id,
			type: 'button',
			variant: 'ghost',
			position: 'left',
			text: 'Test 3',
			onClick: () => vi.fn(),
		};
	});

	it('should create an ControlsEnhancer instance in the reader when the enhancer is used', () => {
		withControls()(reader);

		expect(reader.api.controls).toBeInstanceOf(ControlsEnhancer);
	});

	it('should add a control', () => {
		const enhancer = new ControlsEnhancer();

		enhancer.addControl(control1);

		expect(enhancer.getControl(testControl1Id)).toEqual(control1);
	});

	it('should not add a control with the same id as another control', () => {
		enhancer.addControl(control1);

		expect(() => enhancer.addControl(control1)).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2).before(testControl1Id);

		const controlIndex = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		enhancer.addControl(control1);

		expect(() => enhancer.addControl(control1).before(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should add a control after another control', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2).after(testControl1Id);

		const controlIndex = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		enhancer.addControl(control1);

		expect(() => enhancer.addControl(control1).after(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should update a parameter', () => {
		enhancer.addControl(control1);
		enhancer.updateControl(testControl1Id, { text: 'Updated Control Text' });
		expect(enhancer.getControl(testControl1Id)?.text).toBe('Updated Control Text');
	});

	it('should remove a control', () => {
		enhancer.addControl(control1);
		expect(enhancer.getControl(testControl1Id)).toBeDefined();

		enhancer.removeControl(testControl1Id);
		expect(enhancer.getControl(testControl1Id)).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2).after(testControl1Id);
		enhancer.addControl(control3).after(testControl2Id);
		enhancer.removeControl(testControl2Id);

		const controls = Array.from(enhancer.controls.values());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control3Index = controls.findIndex((ctrl) => ctrl.id === testControl3Id);

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl2Id).before(testControl1Id);

		const controlIndex = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		control1.position = 'right';

		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'left' });

		const movedControl = enhancer.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'center' });

		const movedControl = enhancer.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'right' });

		const movedControl = enhancer.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl1Id).after(testControl2Id);

		const controlIndex = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = enhancer.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		control1.position = 'right';

		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'left' });

		const movedControl = enhancer.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'center' });

		const movedControl = enhancer.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'right' });

		const movedControl = enhancer.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		expect(() => enhancer.moveControl('nonexistentControl').before(testControl1Id)).toThrowError(/cannot find/gi);
	});

	it('should return all controls when the getter controls is called', () => {
		control1.position = 'left';
		control2.position = 'center';
		control3.position = 'right';

		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.addControl(control3);

		const controls = enhancer.controls;

		expect(controls).toHaveLength(3);
		expect(controls).toContain(control1);
		expect(controls).toContain(control2);
		expect(controls).toContain(control3);
	});

	it('should return all left controls when the getter controlsLeft is called', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);

		expect(enhancer.controlsCenter).toHaveLength(0);
		expect(enhancer.controlsRight).toHaveLength(0);

		expect(enhancer.controlsLeft).toHaveLength(2);
		expect(enhancer.controlsLeft).toContain(control1);
		expect(enhancer.controlsLeft).toContain(control2);
		expect(enhancer.controlsLeft.map((ctrl) => ctrl.position)).toEqual(['left', 'left']);
	});

	it('should return all center controls when the getter controlsCenter is called', () => {
		control1.position = 'center';
		control2.position = 'center';
		enhancer.addControl(control1);
		enhancer.addControl(control2);

		expect(enhancer.controlsLeft).toHaveLength(0);
		expect(enhancer.controlsRight).toHaveLength(0);

		expect(enhancer.controlsCenter).toHaveLength(2);
		expect(enhancer.controlsCenter).toContain(control1);
		expect(enhancer.controlsCenter).toContain(control2);
		expect(enhancer.controlsCenter.map((ctrl) => ctrl.position)).toEqual(['center', 'center']);
	});

	it('should return all right controls when the getter controlsRight is called', () => {
		control1.position = 'right';
		control2.position = 'right';
		enhancer.addControl(control1);
		enhancer.addControl(control2);

		expect(enhancer.controlsLeft).toHaveLength(0);
		expect(enhancer.controlsCenter).toHaveLength(0);

		expect(enhancer.controlsRight).toHaveLength(2);
		expect(enhancer.controlsRight).toContain(control1);
		expect(enhancer.controlsRight).toContain(control2);
		expect(enhancer.controlsRight.map((ctrl) => ctrl.position)).toEqual(['right', 'right']);
	});

	it('should clear all controls', () => {
		enhancer.addControl(control1);
		enhancer.addControl(control2);
		enhancer.addControl(control3);
		expect(enhancer.controls).toHaveLength(3);

		enhancer.clearControls();
		expect(enhancer.controls).toHaveLength(0);
	});
});
