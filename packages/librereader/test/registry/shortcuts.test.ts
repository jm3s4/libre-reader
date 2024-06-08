import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test';
import { JSDOM } from 'jsdom';
import { Reader } from '../../src/reader.ts';
import { ShortcutsRegistry, withShortcuts } from '../../src/registry/shortcuts.ts';

const mockRandom = mock(() => Math.random());

describe('ShortcutsRegistry', () => {
	let reader: Reader;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = new Reader([]);
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	it('should create a ShortcutsRegistry instance in the reader when withShortcuts is used', () => {
		withShortcuts()(reader);

		expect(reader.registry.shortcuts).toBeInstanceOf(ShortcutsRegistry);
	});

	it('should have keyboard shortcuts by default', () => {
		const registry = new ShortcutsRegistry(reader);

		expect(registry.keyboardShortcuts.length).toBeGreaterThan(0);
		expect(registry.isShortcutBound('space')).toBeTrue();
		expect(registry.isShortcutBound('left')).toBeTrue();
		expect(registry.isShortcutBound('right')).toBeTrue();
		expect(registry.isShortcutBound('r')).toBeTrue();
		expect(registry.isShortcutBound('home')).toBeTrue();
		expect(registry.isShortcutBound('end')).toBeTrue();
	});

	it('should not have default shortcuts if they are disabled', () => {
		const registry = new ShortcutsRegistry(reader, {
			keyboard: {
				isDefaultShortcutsEnabled: false,
			},
		});

		expect(registry.keyboardShortcuts).toHaveLength(0);
	});

	it('should not add a keyboard shortcut if the key is empty', () => {
		const registry = new ShortcutsRegistry(reader);
		const shortcut = {
			key: '',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut);
		expect(registry.isShortcutBound('')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the name is empty', () => {
		const registry = new ShortcutsRegistry(reader);
		const shortcut = {
			key: 'a',
			name: '',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut);
		expect(registry.isShortcutBound('a')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the runFn is not a function', () => {
		const registry = new ShortcutsRegistry(reader);
		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: null,
		};
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		registry.addKeyboardShortcut(shortcut as any);
		expect(registry.isShortcutBound('a')).toBeFalse();
	});

	it('should add a keyboard shortcut', () => {
		const registry = new ShortcutsRegistry(reader);

		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};

		registry.addKeyboardShortcut(shortcut);
		expect(registry.isShortcutBound('a')).toBeTrue();
	});

	it('should remove a keyboard shortcut', () => {
		const registry = new ShortcutsRegistry(reader);

		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};

		registry.addKeyboardShortcut(shortcut);
		expect(registry.isShortcutBound('a')).toBeTrue();

		registry.removeKeyboardShortcut('a');
		expect(registry.isShortcutBound('a')).toBeFalse();
	});

	it('should not overwrite an existing shortcut if overwrite is not set to true', () => {
		const registry = new ShortcutsRegistry(reader);

		const shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut1);

		const shortcut2 = {
			key: 'a',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut2);

		expect(registry.keyboardShortcuts.find((s) => s.key === 'a')?.name).toBe('Test Shortcut 1');
	});

	it('should overwrite an existing shortcut if overwrite is set to true', () => {
		const registry = new ShortcutsRegistry(reader);

		const shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut1);

		const shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		registry.addKeyboardShortcut(shortcut2, { overwrite: true });

		expect(registry.keyboardShortcuts.find((s) => s.key === 'b')?.name).toBe('Test Shortcut 2');
	});

	it('should invert scroll direction', () => {
		const registry = new ShortcutsRegistry(reader);

		expect(registry.options.mouse.isScrollInverted).toBeFalse();
		registry.invertScroll();
		expect(registry.options.mouse.isScrollInverted).toBeTrue();
	});

	it('should not attach scroll event listener if isScrollGesturesEnabled is false', () => {
		const addEventListenerSpy = spyOn(window, 'addEventListener');
		const removeEventListenerSpy = spyOn(window, 'removeEventListener');

		new ShortcutsRegistry(reader, {
			mouse: {
				isScrollGesturesEnabled: false,
			},
		});

		expect(addEventListenerSpy).not.toHaveBeenCalledWith('wheel', expect.any(Function));

		addEventListenerSpy.mockRestore();
		removeEventListenerSpy.mockRestore();
	});
});
