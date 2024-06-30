import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader } from '../../src/factory.ts';
import {
	type KeyboardShortcut,
	KeyboardShortcutsProvider,
	provideKeyboardShortcuts,
} from '../../src/providers/keyboard-shortcuts.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('KeyboardShortcutsProvider', () => {
	let reader: LibreReader;
	let provider: KeyboardShortcutsProvider;
	let shortcut1: KeyboardShortcut;
	let shortcut2: KeyboardShortcut;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = createReader({ nodes: [] });

		provider = new KeyboardShortcutsProvider(reader);

		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut',
			runFn: () => vi.fn(),
		};

		shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => vi.fn(),
		};
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	it("should create a KeyboardShortcutsProvider instance in the reader's API when the provider is used", () => {
		provideKeyboardShortcuts()(reader);
		expect(reader.api.keyboardShortcuts).toBeInstanceOf(KeyboardShortcutsProvider);
	});

	it('should not bind a keyboard shortcut if the key is empty', () => {
		provider.bindShortcut({
			key: '',
			name: 'Test Shortcut',
			runFn: () => vi.fn(),
		});
		expect(provider.isShortcutBound('')).toBe(false);
	});

	it('should not bind a keyboard shortcut if the name is empty', () => {
		provider.bindShortcut({
			key: 'a',
			name: '',
			runFn: () => vi.fn(),
		});
		expect(provider.isShortcutBound('a')).toBe(false);
	});

	it('should not bind a keyboard shortcut if the runFn is not a function', () => {
		provider.bindShortcut({
			key: 'a',
			name: 'Test Shortcut',
			runFn: null,
		} as unknown as KeyboardShortcut);
		expect(provider.isShortcutBound('a')).toBe(false);
	});

	it('should bind a keyboard shortcut', () => {
		provider.bindShortcut(shortcut1);
		expect(provider.isShortcutBound('a')).toBe(true);
	});

	it('should unbind a keyboard shortcut', () => {
		provider.bindShortcut(shortcut1);
		expect(provider.isShortcutBound('a')).toBe(true);

		provider.unbindShortcut('a');
		expect(provider.isShortcutBound('a')).toBe(false);
	});

	it('should not overwrite an existing shortcut if overwrite is not set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => vi.fn(),
		};
		provider.bindShortcut(shortcut1);

		shortcut2 = {
			key: 'a',
			name: 'Test Shortcut 2',
			runFn: () => vi.fn(),
		};
		provider.bindShortcut(shortcut2);

		expect(provider.keyboardShortcuts.find((s) => s.key === 'a')?.name).toBe('Test Shortcut 1');
	});

	it('should overwrite an existing shortcut if overwrite is set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => vi.fn(),
		};
		provider.bindShortcut(shortcut1);

		shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => vi.fn(),
		};
		provider.bindShortcut(shortcut2, { overwrite: true });

		expect(provider.keyboardShortcuts.find((s) => s.key === 'b')?.name).toBe('Test Shortcut 2');
	});
});
