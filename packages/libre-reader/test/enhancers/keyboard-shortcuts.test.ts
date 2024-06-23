import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
	type KeyboardShortcut,
	KeyboardShortcutsEnhancer,
	withKeyboardShortcuts,
} from '../../src/enhancers/keyboard-shortcuts.ts';
import { createReader } from '../../src/factory.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('KeyboardShortcutsEnhancer', () => {
	let reader: LibreReader;
	let enhancer: KeyboardShortcutsEnhancer;
	let shortcut1: KeyboardShortcut;
	let shortcut2: KeyboardShortcut;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = createReader({ nodes: [] });

		enhancer = new KeyboardShortcutsEnhancer(reader);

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

	it("should create a KeyboardShortcutsEnhancer instance in the reader's API when the enhancer is used", () => {
		withKeyboardShortcuts()(reader);

		expect(reader.api.keyboardShortcuts).toBeInstanceOf(KeyboardShortcutsEnhancer);
	});

	it('should not bind a keyboard shortcut if the key is empty', () => {
		enhancer.bindShortcut({
			key: '',
			name: 'Test Shortcut',
			runFn: () => vi.fn(),
		});

		expect(enhancer.isShortcutBound('')).toBe(false);
	});

	it('should not bind a keyboard shortcut if the name is empty', () => {
		enhancer.bindShortcut({
			key: 'a',
			name: '',
			runFn: () => vi.fn(),
		});

		expect(enhancer.isShortcutBound('a')).toBe(false);
	});

	it('should not bind a keyboard shortcut if the runFn is not a function', () => {
		enhancer.bindShortcut({
			key: 'a',
			name: 'Test Shortcut',
			runFn: null,
		} as unknown as KeyboardShortcut);

		expect(enhancer.isShortcutBound('a')).toBe(false);
	});

	it('should bind a keyboard shortcut', () => {
		enhancer.bindShortcut(shortcut1);

		expect(enhancer.isShortcutBound('a')).toBe(true);
	});

	it('should unbind a keyboard shortcut', () => {
		enhancer.bindShortcut(shortcut1);
		expect(enhancer.isShortcutBound('a')).toBe(true);

		enhancer.unbindShortcut('a');
		expect(enhancer.isShortcutBound('a')).toBe(false);
	});

	it('should not overwrite an existing shortcut if overwrite is not set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => vi.fn(),
		};
		enhancer.bindShortcut(shortcut1);

		shortcut2 = {
			key: 'a',
			name: 'Test Shortcut 2',
			runFn: () => vi.fn(),
		};
		enhancer.bindShortcut(shortcut2);

		expect(enhancer.keyboardShortcuts.find((s) => s.key === 'a')?.name).toBe('Test Shortcut 1');
	});

	it('should overwrite an existing shortcut if overwrite is set to true', () => {
		shortcut1 = {
			key: 'a',
			name: 'Test Shortcut 1',
			runFn: () => vi.fn(),
		};
		enhancer.bindShortcut(shortcut1);

		shortcut2 = {
			key: 'b',
			name: 'Test Shortcut 2',
			runFn: () => vi.fn(),
		};
		enhancer.bindShortcut(shortcut2, { overwrite: true });

		expect(enhancer.keyboardShortcuts.find((s) => s.key === 'b')?.name).toBe('Test Shortcut 2');
	});
});
