import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test';
import { Reader } from '../../src/reader.ts';
import { InterfaceControlsRegistry, withInterfaceControls } from '../../src/registry/interface-controls.ts';

const mockRandom = mock(() => Math.random());

describe('InterfaceControlsRegistry', () => {
	let reader: Reader;

	beforeEach(() => {
		reader = new Reader([
			{
				id: 0,
				kind: 'paragraph',
				value: 'Hello,',
			},
			{
				id: 1,
				kind: 'paragraph',
				value: 'world!',
			},
		]);
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	it('should create a InterfaceControlsRegistry instance in the reader when withInterfaceControls is used', () => {
		withInterfaceControls()(reader);

		expect(reader.registry.interfaceControls).toBeInstanceOf(InterfaceControlsRegistry);
	});

	it('should have default controls', () => {
		const registry = new InterfaceControlsRegistry(reader);

		expect(registry.controls.center?.length).toBe(3);
		expect(registry.controls.center?.[0].text).toBe('Previous');
		expect(registry.controls.center?.[1].text).toBe('Play/Pause');
		expect(registry.controls.center?.[2].text).toBe('Next');
	});

	it('should add a control', () => {
		const registry = new InterfaceControlsRegistry(reader);

		const control = {
			text: 'Test Control',
			runFn: () => mockRandom(),
		};

		registry.addControl({ control, position: 'left' });
		expect(registry.controls.left?.[0].text).toBe('Test Control');
	});

	it('should remove a control', () => {
		const registry = new InterfaceControlsRegistry(reader);

		const control = {
			text: 'Test Control',
			runFn: () => mockRandom(),
		};

		registry.addControl({ control, position: 'left' });
		expect(registry.controls.left?.[0].text).toBe('Test Control');

		registry.removeControl({ position: 'left', at: 0 });
		expect(registry.controls.left?.length).toBe(0);
	});

	it('should not add a control if position is undefined', () => {
		const registry = new InterfaceControlsRegistry(reader);

		const control = {
			text: 'Test Control',
			runFn: () => mockRandom(),
		};

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		registry.addControl({ control, position: undefined as any });
		expect(registry.controls.left?.length).toBe(0);
		expect(registry.controls.center?.length).toBe(3);
		expect(registry.controls.right?.length).toBe(0);
	});

	it('should not remove a control if position is undefined', () => {
		const registry = new InterfaceControlsRegistry(reader);

		const control = {
			text: 'Test Control',
			runFn: () => mockRandom(),
		};

		registry.addControl({ control, position: 'left' });
		expect(registry.controls.left?.length).toBe(1);

		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		registry.removeControl({ position: undefined as any, at: 0 });
		expect(registry.controls.left?.length).toBe(1);
	});

	it('should not remove a control if index is out of bounds', () => {
		const registry = new InterfaceControlsRegistry(reader);

		const control = {
			text: 'Test Control',
			runFn: () => mockRandom(),
		};

		registry.addControl({ control, position: 'left' });
		expect(registry.controls.left?.length).toBe(1);

		registry.removeControl({ position: 'left', at: 1 });
		expect(registry.controls.left?.length).toBe(1);
	});
});
