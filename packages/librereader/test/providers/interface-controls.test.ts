import { beforeEach, describe, expect, it, mock } from 'bun:test';
import {
	type InterfaceControl,
	InterfaceControlsProvider,
	provideInterfaceControls,
} from '../../src/providers/interfaceControls.ts';
import { LibreReader } from '../../src/reader.ts';

const mockRandom = mock(() => Math.random());

describe('InterfaceControlsProvider', () => {
	let reader: LibreReader;
	let control: InterfaceControl;

	beforeEach(() => {
		reader = new LibreReader([]);
		control = {
			id: 'test-control',
			type: 'button',
			position: 'left',
			text: 'Test',
			onClick: () => mockRandom(),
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

		expect(provider.getControl('test-control')).toEqual(control);
	});

	it('should not add a control with the same id as another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl({ ...control, id: 'test-control-2' });

		expect(() => provider.addControl({ ...control, id: 'test-control-2' })).toThrowError(/already exists/g);
	});

	it('should add a control before another control', () => {
		const provider = new InterfaceControlsProvider(reader);

		provider.addControl(control);
		provider.addControl({ ...control, id: 'test-control-2' }).before('test-control');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control-2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding before', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(() => provider.addControl({ ...control, id: 'test-control-2' }).before('test-control')).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a control after another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);
		provider.addControl({ ...control, id: 'test-control-2' }).after('test-control');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control-2');

		expect(control2Index).toBeGreaterThan(controlIndex);
	});

	it('should not add a control with the same id as another control when adding after', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);

		expect(() => provider.addControl({ ...control, id: 'test-control-2' }).after('test-control')).toThrowError(
			/already exists/gi,
		);
	});

	it('should remove a control', () => {
		const provider = new InterfaceControlsProvider(reader);
		provider.addControl(control);
		provider.removeControl('test-control');

		expect(provider.getControl('test-control')).toBeUndefined();
	});

	it('should maintain the order of controls when a control is removed', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		const control3 = { ...control, id: 'test-control3' };
		provider.addControl(control);
		provider.addControl(control2).after('test-control');
		provider.addControl(control3).after('test-control-2');
		provider.removeControl('test-control-2');

		const controls = Array.from(provider.controls.values());
		const controlIndex = controls.findIndex((ctrl) => ctrl.id === 'test-control');
		const control3Index = controls.findIndex((ctrl) => ctrl.id === 'test-control3');

		expect(control3Index).toBeGreaterThan(controlIndex);
	});

	it('should move a control before another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control-2').before('test-control');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control-2');

		expect(control2Index).toBeLessThan(controlIndex);
	});

	it('should move a control before another control with a new position of left', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control-2').before('test-control', { newPosition: 'left' });

		const movedControl = provider.getControl('test-control-2');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control before another control with a new position of center', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control-2').before('test-control', { newPosition: 'center' });

		const movedControl = provider.getControl('test-control-2');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control before another control with a new position of right', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control-2').before('test-control', { newPosition: 'right' });

		const movedControl = provider.getControl('test-control-2');
		expect(movedControl?.position).toEqual('right');
	});

	it('should move a control after another control', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control').after('test-control-2');

		const controlIndex = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control');
		const control2Index = provider.controls.findIndex((ctrl) => ctrl.id === 'test-control-2');

		expect(controlIndex).toBeGreaterThan(control2Index);
	});

	it('should move a control after another control with a new position of left', () => {
		const provider = new InterfaceControlsProvider(reader);
		control.position = 'right';
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control').after('test-control-2', { newPosition: 'left' });

		const movedControl = provider.getControl('test-control');
		expect(movedControl?.position).toEqual('left');
	});

	it('should move a control after another control with a new position of center', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control').after('test-control-2', { newPosition: 'center' });

		const movedControl = provider.getControl('test-control');
		expect(movedControl?.position).toEqual('center');
	});

	it('should move a control after another control with a new position of right', () => {
		const provider = new InterfaceControlsProvider(reader);
		const control2 = { ...control, id: 'test-control-2' };
		provider.addControl(control);
		provider.addControl(control2);
		provider.moveControl('test-control').after('test-control-2', { newPosition: 'right' });

		const movedControl = provider.getControl('test-control');
		expect(movedControl?.position).toEqual('right');
	});

	it('should throw an error if the control to be moved does not exist', () => {
		const provider = new InterfaceControlsProvider(reader);

		expect(() => provider.moveControl('nonexistentControl').before('test-control')).toThrowError(/cannot find/gi);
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
