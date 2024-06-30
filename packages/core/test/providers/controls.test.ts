import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader } from '../../src/factory.ts';
import { type Control, ControlsProvider, provideControls } from '../../src/providers/controls.ts';
import type { LibreReader } from '../../src/reader.ts';

const testControl1Id = 'test-control-1';
const testControl2Id = 'test-control-2';
const testControl3Id = 'test-control-3';

describe('ControlsProvider', () => {
	let reader: LibreReader;
	let provider: ControlsProvider;
	let control1: Control;
	let control2: Control;
	let control3: Control;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

		provider = new ControlsProvider(reader);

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

	it('should create an ControlsProvider instance in the reader when the provider is used', () => {
		provideControls()(reader);

		expect(reader.api.controls).toBeInstanceOf(ControlsProvider);
	});

	it('should add a control', () => {
		const provider = new ControlsProvider(reader);

		provider.addControl(control1);

		expect(provider.getControl(testControl1Id)).toEqual(control1);
	});

	it('should not add a control with the same id as another control', () => {
		provider.addControl(control1);

		expect(() => provider.addControl(control1)).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		provider.addControl(control1);
		provider.addControl(control2).before(testControl1Id);

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		provider.addControl(control1);

		expect(() => provider.addControl(control1).before(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should add a control after another control', () => {
		provider.addControl(control1);
		provider.addControl(control2).after(testControl1Id);

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		provider.addControl(control1);

		expect(() => provider.addControl(control1).after(testControl1Id)).toThrowError(/already exists/gi);
	});

	it('should update a parameter', () => {
		provider.addControl(control1);
		provider.updateControl(testControl1Id, { text: 'Updated Control Text' });
		expect(provider.getControl(testControl1Id)?.text).toBe('Updated Control Text');
	});

	it('should remove a control', () => {
		provider.addControl(control1);
		expect(provider.getControl(testControl1Id)).toBeDefined();

		provider.removeControl(testControl1Id);
		expect(provider.getControl(testControl1Id)).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		provider.addControl(control1);
		provider.addControl(control2).after(testControl1Id);
		provider.addControl(control3).after(testControl2Id);
		provider.removeControl(testControl2Id);

		const controls = Array.from(provider.controls.values());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control3Index = controls.findIndex((ctrl) => ctrl.id === testControl3Id);

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl2Id).before(testControl1Id);

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		control1.position = 'right';

		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'left' });

		const movedControl = provider.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'center' });

		const movedControl = provider.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl2Id).before(testControl1Id, { newPosition: 'right' });

		const movedControl = provider.getControl(testControl2Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl1Id).after(testControl2Id);

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === testControl1Id);
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === testControl2Id);

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		control1.position = 'right';

		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'left' });

		const movedControl = provider.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'center' });

		const movedControl = provider.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.moveControl(testControl1Id).after(testControl2Id, { newPosition: 'right' });

		const movedControl = provider.getControl(testControl1Id);
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		expect(() => provider.moveControl('nonexistentControl').before(testControl1Id)).toThrowError(/cannot find/gi);
	});

	it('should return all controls when the getter controls is called', () => {
		control1.position = 'left';
		control2.position = 'center';
		control3.position = 'right';

		provider.addControl(control1);
		provider.addControl(control2);
		provider.addControl(control3);

		const controls = provider.controls;

		expect(controls).toHaveLength(3);
		expect(controls).toContain(control1);
		expect(controls).toContain(control2);
		expect(controls).toContain(control3);
	});

	it('should return all left controls when the getter controlsLeft is called', () => {
		provider.addControl(control1);
		provider.addControl(control2);

		expect(provider.controlsCenter).toHaveLength(0);
		expect(provider.controlsRight).toHaveLength(0);

		expect(provider.controlsLeft).toHaveLength(2);
		expect(provider.controlsLeft).toContain(control1);
		expect(provider.controlsLeft).toContain(control2);
		expect(provider.controlsLeft.map((ctrl) => ctrl.position)).toEqual(['left', 'left']);
	});

	it('should return all center controls when the getter controlsCenter is called', () => {
		control1.position = 'center';
		control2.position = 'center';
		provider.addControl(control1);
		provider.addControl(control2);

		expect(provider.controlsLeft).toHaveLength(0);
		expect(provider.controlsRight).toHaveLength(0);

		expect(provider.controlsCenter).toHaveLength(2);
		expect(provider.controlsCenter).toContain(control1);
		expect(provider.controlsCenter).toContain(control2);
		expect(provider.controlsCenter.map((ctrl) => ctrl.position)).toEqual(['center', 'center']);
	});

	it('should return all right controls when the getter controlsRight is called', () => {
		control1.position = 'right';
		control2.position = 'right';
		provider.addControl(control1);
		provider.addControl(control2);

		expect(provider.controlsLeft).toHaveLength(0);
		expect(provider.controlsCenter).toHaveLength(0);

		expect(provider.controlsRight).toHaveLength(2);
		expect(provider.controlsRight).toContain(control1);
		expect(provider.controlsRight).toContain(control2);
		expect(provider.controlsRight.map((ctrl) => ctrl.position)).toEqual(['right', 'right']);
	});

	it('should clear all controls', () => {
		provider.addControl(control1);
		provider.addControl(control2);
		provider.addControl(control3);
		expect(provider.controls).toHaveLength(3);

		provider.clearControls();
		expect(provider.controls).toHaveLength(0);
	});
});
