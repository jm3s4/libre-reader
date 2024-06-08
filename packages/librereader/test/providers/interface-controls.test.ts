import { beforeEach, describe, expect, it, mock } from 'bun:test';
import {
	type InterfaceControl,
	InterfaceControlsProvider,
	provideInterfaceControls,
} from '../../src/providers/interface-controls.ts';
import { Reader } from '../../src/reader.ts';

const mockRandom = mock(() => Math.random());

describe('InterfaceControlsProvider', () => {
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

	it('should create an InterfaceControlsProvider instance in the reader when the provider is used', () => {
		provideInterfaceControls()(reader);

		expect(reader.providers.interfaceControls).toBeInstanceOf(InterfaceControlsProvider);
	});

	it('should have default controls if isDefaultControlsEnabled is true', () => {
		const provider = new InterfaceControlsProvider(reader, {
			isDefaultControlsEnabled: true,
		});

		expect(provider.controls.length).toBeGreaterThan(0);
	});

	it('should not have default controls if isDefaultControlsEnabled is false', () => {
		const provider = new InterfaceControlsProvider(reader, {
			isDefaultControlsEnabled: false,
		});

		expect(provider.controls).toHaveLength(0);
	});

	it('should add a control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(provider.getControl('testControl')).toEqual(control);
	});

	it('should not add a control with the same id as another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(() => provider.addControl({ ...control, text: 'Test 2' })).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		const provider = new InterfaceControlsProvider(reader);

		provider.addControl(control);
		provider.addControl({ ...control, id: 'testControl2', text: 'Test 2' }).before('testControl');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(() => provider.addControl({ ...control, text: 'Test 2' }).before('testControl')).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a control after another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);
		provider.addControl({ ...control, id: 'testControl2', text: 'Test 2' }).after('testControl');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(() => provider.addControl({ ...control, text: 'Test 2' }).after('testControl')).toThrowError(
			/already exists/gi,
		);
	});

	it('should remove a control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);
		provider.removeControl('testControl');

		expect(provider.getControl('testControl')).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		const control3 = { ...control, id: 'testControl3' };
		provider.addControl(control);
		provider.addControl(control2).after('testControl');
		provider.addControl(control3).after('testControl2');
		provider.removeControl('testControl2');

		const controls = Array.from(provider.controls.values());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control3Index = controls.findIndex((ctrl) => ctrl.id === 'testControl3');

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl2').before('testControl');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl2').before('testControl', { newPosition: 'left' });

		const movedControl = provider.getControl('testControl2');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl2').before('testControl', { newPosition: 'center' });

		const movedControl = provider.getControl('testControl2');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl2').before('testControl', { newPosition: 'right' });

		const movedControl = provider.getControl('testControl2');
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl').after('testControl2');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'testControl2');

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl').after('testControl2', { newPosition: 'left' });

		const movedControl = provider.getControl('testControl');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl').after('testControl2', { newPosition: 'center' });

		const movedControl = provider.getControl('testControl');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'testControl2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('testControl').after('testControl2', { newPosition: 'right' });

		const movedControl = provider.getControl('testControl');
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		const provider = new InterfaceControlsProvider(reader);

		expect(() => provider.moveControl('nonexistentControl').before('testControl')).toThrowError(/cannot find/gi);
	});

	it('should return all controls when the getter controls is called', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);
		const controls = provider.controls;

		expect(controls).toContain(control);
	});

	it('should return all left controls when the getter controlsLeft is called', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(provider.controlsLeft).toContain(control);
	});

	it('should return all center controls when the getter controlsCenter is called', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'center';
		provider.addControl(control);

		expect(provider.controlsCenter).toContain(control);
	});

	it('should return all right controls when the getter controlsRight is called', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'right';
		provider.addControl(control);

		expect(provider.controlsRight).toContain(control);
	});
});
