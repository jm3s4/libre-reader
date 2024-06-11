import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test';
import { JSDOM } from 'jsdom';
import { ShortcutsProvider, provideShortcuts } from '../../src/providers/shortcuts.ts';
import { LibreReader } from '../../src/reader.ts';

const mockRandom = mock(() => Math.random());

describe('ShortcutsProvider', () => {
	let reader: LibreReader;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = new LibreReader([]);
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	it('should create a ShortcutsProvider instance in the reader when the provider is used', () => {
		provideShortcuts()(reader);

		expect(reader.providers.shortcuts).toBeInstanceOf(ShortcutsProvider);
	});

	it('should have default keyboard shortcuts if they are enabled', () => {
		const provider = new ShortcutsProvider(reader, {
			keyboard: {
				isDefaultShortcutsEnabled: true,
			},
		});

		expect(provider.keyboardShortcuts.length).toBeGreaterThan(0);
		expect(provider.isShortcutBound('space')).toBeTrue();
		expect(provider.isShortcutBound('left')).toBeTrue();
		expect(provider.isShortcutBound('right')).toBeTrue();
		expect(provider.isShortcutBound('r')).toBeTrue();
		expect(provider.isShortcutBound('home')).toBeTrue();
		expect(provider.isShortcutBound('end')).toBeTrue();
	});

	it('should not have default keyboard shortcuts if they are not enabled', () => {
		const provider = new ShortcutsProvider(reader);

		expect(provider.keyboardShortcuts).toHaveLength(0);
	});

	it('should not add a keyboard shortcut if the key is empty', () => {
		const provider = new ShortcutsProvider(reader);
		const shortcut = {
			key: '',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut);
		expect(provider.isShortcutBound('')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the name is empty', () => {
		const provider = new ShortcutsProvider(reader);
		const shortcut = {
			key: 'a',
			name: '',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut);
		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the runFn is not a function', () => {
		const provider = new ShortcutsProvider(reader);
		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: null,
		};
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		provider.addKeyboardShortcut(shortcut as any);
		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should add a keyboard shortcut', () => {
		const provider = new ShortcutsProvider(reader);

		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};

		provider.addKeyboardShortcut(shortcut);
		expect(provider.isShortcutBound('a')).toBeTrue();
	});

	it('should remove a keyboard shortcut', () => {
		const provider = new ShortcutsProvider(reader);

		const shortcut = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};

		provider.addKeyboardShortcut(shortcut);
		expect(provider.isShortcutBound('a')).toBeTrue();

		provider.removeKeyboardShortcut('a');
		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should not overwrite an existing shortcut if overwrite is not set to true', () => {
		const provider = new ShortcutsProvider(reader);

		const shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut1);

		const shortcut2 = {
			key: 'a',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut2);

		expect(provider.keyboardShortcuts.find((s) => s.key === 'a')?.name).toBe('Test Shortcut 1');
	});

	it('should overwrite an existing shortcut if overwrite is set to true', () => {
		const provider = new ShortcutsProvider(reader);

		const shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut1);

		const shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut2, { overwrite: true });

		expect(provider.keyboardShortcuts.find((s) => s.key === 'b')?.name).toBe('Test Shortcut 2');
	});

	it('should invert scroll direction', () => {
		const provider = new ShortcutsProvider(reader);

		expect(provider.options.mouse.isScrollInverted).toBeFalse();
		provider.invertScroll();
		expect(provider.options.mouse.isScrollInverted).toBeTrue();
	});

	it('should not attach scroll event listener if isScrollGesturesEnabled is false', () => {
		const addEventListenerSpy = spyOn(window, 'addEventListener');
		const removeEventListenerSpy = spyOn(window, 'removeEventListener');

		new ShortcutsProvider(reader, {
			mouse: {
				isScrollGesturesEnabled: false,
			},
		});

		expect(addEventListenerSpy).not.toHaveBeenCalledWith('wheel', expect.any(Function));

		addEventListenerSpy.mockRestore();
		removeEventListenerSpy.mockRestore();
	});
});
