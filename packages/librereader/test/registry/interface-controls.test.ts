import { beforeEach, describe, expect, it, mock } from 'bun:test';
import { Reader } from '../../src/reader.ts';
import {
	type InterfaceControl,
	InterfaceControlsRegistry,
	withInterfaceControls,
} from '../../src/registry/interface-controls.ts';

const mockRandom = mock(() => Math.random());

describe('InterfaceControlsRegistry', () => {
	let reader: Reader;
	let control: InterfaceControl;

	beforeEach(() => {
		reader = new Reader([]);
		control = {
			id: 'testControl',
			position: 'left',
			text: 'Test',
			runFn: () => mockRandom(),
		};
	});

	it('should create an InterfaceControlsRegistry instance in the reader when withInterfaceControls is used', () => {
		withInterfaceControls()(reader);

		expect(reader.registry.interfaceControls).toBeInstanceOf(InterfaceControlsRegistry);
	});

	it('should have default controls if isDefaultControlsEnabled is true', () => {
		const registry = new InterfaceControlsRegistry(reader, {
			isDefaultControlsEnabled: true,
		});

		expect(registry.controls.length).toBeGreaterThan(0);
	});

	it('should not have default controls if isDefaultControlsEnabled is false', () => {
		const registry = new InterfaceControlsRegistry(reader, {
			isDefaultControlsEnabled: false,
		});

		expect(registry.controls).toHaveLength(0);
	});

	it('should add a control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);

		expect(registry.getControl('testControl')).toEqual(control);
	});

	it('should not add a control with the same id as another control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);

		expect(() => registry.addControl({ ...control, text: 'Test 2' })).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		const registry = new InterfaceControlsRegistry(reader);

		registry.addControl(control);
		registry.addControl({ ...control, id: 'testControl2', text: 'Test 2' }).before('testControl');

		const controlIndex = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);

		expect(() => registry.addControl({ ...control, text: 'Test 2' }).before('testControl')).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a control after another control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);
		registry.addControl({ ...control, id: 'testControl2', text: 'Test 2' }).after('testControl');

		const controlIndex = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);

		expect(() => registry.addControl({ ...control, text: 'Test 2' }).after('testControl')).toThrowError(
			/already exists/gi,
		);
	});

	it('should remove a control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);
		registry.removeControl('testControl');

		expect(registry.getControl('testControl')).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		const control3 = { ...control, id: 'testControl3' };
		registry.addControl(control);
		registry.addControl(control2).after('testControl');
		registry.addControl(control3).after('testControl2');
		registry.removeControl('testControl2');

		const controls = Array.from(registry.controls.values());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control3Index = controls.findIndex((ctrl) => ctrl.id === 'testControl3');

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl2').before('testControl');

		const controlIndex = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		const registry = new InterfaceControlsRegistry(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl2').before('testControl', { newPosition: 'left' });

		const movedControl = registry.getControl('testControl2');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl2').before('testControl', { newPosition: 'center' });

		const movedControl = registry.getControl('testControl2');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl2').before('testControl', { newPosition: 'right' });

		const movedControl = registry.getControl('testControl2');
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl').after('testControl2');

		const controlIndex = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = registry.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		const registry = new InterfaceControlsRegistry(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl').after('testControl2', { newPosition: 'left' });

		const movedControl = registry.getControl('testControl');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl').after('testControl2', { newPosition: 'center' });

		const movedControl = registry.getControl('testControl');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		const registry = new InterfaceControlsRegistry(reader);
		const control2 = { ...control, id: 'testControl2' };
		registry.addControl(control);
		registry.addControl(control2);
		registry.moveControl('testControl').after('testControl2', { newPosition: 'right' });

		const movedControl = registry.getControl('testControl');
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		const registry = new InterfaceControlsRegistry(reader);

		expect(() => registry.moveControl('nonexistentControl').before('testControl')).toThrowError(/cannot find/gi);
	});

	it('should return all controls when the getter controls is called', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);
		const controls = registry.controls;

		expect(controls).toContain(control);
	});

	it('should return all left controls when the getter controlsLeft is called', () => {
		const registry = new InterfaceControlsRegistry(reader);
		registry.addControl(control);

		expect(registry.controlsLeft).toContain(control);
	});

	it('should return all center controls when the getter controlsCenter is called', () => {
		const registry = new InterfaceControlsRegistry(reader);
		control.position = 'center';
		registry.addControl(control);

		expect(registry.controlsCenter).toContain(control);
	});

	it('should return all right controls when the getter controlsRight is called', () => {
		const registry = new InterfaceControlsRegistry(reader);
		control.position = 'right';
		registry.addControl(control);

		expect(registry.controlsRight).toContain(control);
	});
});
