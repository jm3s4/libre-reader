import { afterEach, beforeEach, describe, expect, it, mock, spyOn } from 'bun:test';
import { JSDOM } from 'jsdom';
import { type KeyboardShortcut, ShortcutsProvider, provideShortcuts } from '../../src/providers/provider-shortcuts.ts';
import { LibreReader } from '../../src/reader.ts';

const mockRandom = mock(() => Math.random());

describe('ShortcutsProvider', () => {
	let reader: LibreReader;
	let provider: ShortcutsProvider;
	let shortcut1: KeyboardShortcut;
	let shortcut2: KeyboardShortcut;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = new LibreReader([]);

		provider = new ShortcutsProvider(reader, {
			keyboard: {
				isDefaultShortcutsEnabled: false,
			},
			mouse: {
				isScrollGesturesEnabled: false,
				isScrollInverted: false,
			},
		});

		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		};

		shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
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

	it('should have default keyboard shortcuts if they are not disabled', () => {
		provider = new ShortcutsProvider(reader);

		expect(provider.keyboardShortcuts.length).toBeGreaterThan(0);
		expect(provider.isShortcutBound('space')).toBeTrue();
		expect(provider.isShortcutBound('left')).toBeTrue();
		expect(provider.isShortcutBound('right')).toBeTrue();
		expect(provider.isShortcutBound('r')).toBeTrue();
		expect(provider.isShortcutBound('home')).toBeTrue();
		expect(provider.isShortcutBound('end')).toBeTrue();
	});

	it('should not have default keyboard shortcuts if they are disabled', () => {
		const provider = new ShortcutsProvider(reader, {
			keyboard: {
				isDefaultShortcutsEnabled: false,
			},
		});

		expect(provider.keyboardShortcuts).toHaveLength(0);
	});

	it('should not add a keyboard shortcut if the key is empty', () => {
		provider.addKeyboardShortcut({
			key: '',
			name: 'Test Shortcut',
			runFn: () => mockRandom(),
		});

		expect(provider.isShortcutBound('')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the name is empty', () => {
		provider.addKeyboardShortcut({
			key: 'a',
			name: '',
			runFn: () => mockRandom(),
		});

		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should not add a keyboard shortcut if the runFn is not a function', () => {
		provider.addKeyboardShortcut({
			key: 'a',
			name: 'Test Shortcut',
			runFn: null,
		} as unknown as KeyboardShortcut);

		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should add a keyboard shortcut', () => {
		provider.addKeyboardShortcut(shortcut1);

		expect(provider.isShortcutBound('a')).toBeTrue();
	});

	it('should remove a keyboard shortcut', () => {
		provider.addKeyboardShortcut(shortcut1);
		expect(provider.isShortcutBound('a')).toBeTrue();

		provider.removeKeyboardShortcut('a');
		expect(provider.isShortcutBound('a')).toBeFalse();
	});

	it('should not overwrite an existing shortcut if overwrite is not set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut1);

		shortcut2 = {
			key: 'a',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut2);

		expect(provider.keyboardShortcuts.find((s) => s.key === 'a')?.name).toBe('Test Shortcut 1');
	});

	it('should overwrite an existing shortcut if overwrite is set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut1);

		shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => mockRandom(),
		};
		provider.addKeyboardShortcut(shortcut2, { overwrite: true });

		expect(provider.keyboardShortcuts.find((s) => s.key === 'b')?.name).toBe('Test Shortcut 2');
	});

	it('should invert scroll direction', () => {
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
