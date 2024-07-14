import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type KeyBinding, KeyBindingsProvider } from '../../src/index.ts';
import { type LibreReader, createReader } from '../../src/reader.ts';

describe('KeyBindingsProvider', () => {
	let reader: LibreReader;
	let provider: KeyBindingsProvider;
	let binding1: KeyBinding;
	let binding2: KeyBinding;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = createReader({ nodes: [] });

		provider = new KeyBindingsProvider(reader);

		binding1 = {
			key: 'a',
			name: 'Test Binding',
			command: vi.fn(),
		};

		binding2 = {
			key: 'b',
			name: 'Test Binding 2',
			command: vi.fn(),
		};
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	it('should not bind a key if the key is empty', () => {
		provider.add({
			key: '',
			name: 'Test Binding',
			command: vi.fn(),
		});
		expect(provider.isKeyBound('')).toBe(false);
	});

	it('should not bind a key if the name is empty', () => {
		provider.add({
			key: 'a',
			name: '',
			command: vi.fn(),
		});
		expect(provider.isKeyBound('a')).toBe(false);
	});

	it('should not bind a key if the command is not a function', () => {
		provider.add({
			key: 'a',
			name: 'Test Binding',
			command: null,
		} as unknown as KeyBinding);
		expect(provider.isKeyBound('a')).toBe(false);
	});

	it('should bind a key', () => {
		provider.add(binding1);
		expect(provider.isKeyBound('a')).toBe(true);
	});

	it('should unbind a key', () => {
		provider.add(binding1);
		expect(provider.isKeyBound('a')).toBe(true);

		provider.remove('a');
		expect(provider.isKeyBound('a')).toBe(false);
	});

	it('should not overwrite an existing binding if overwrite is not set to true', () => {
		binding1 = {
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};
		provider.add(binding1);

		binding2 = {
			key: 'a',
			name: 'Test Binding 2',
			command: vi.fn(),
		};
		provider.add(binding2);

		expect(provider.getBindings().find((b) => b.key === 'a')?.name).toBe('Test Binding 1');
	});

	it('should overwrite an existing binding if overwrite is set to true', () => {
		binding1 = {
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};
		provider.add(binding1);

		binding2 = {
			key: 'a',
			name: 'Test Binding 2',
			command: vi.fn(),
		};
		provider.add(binding2, { overwrite: true });

		expect(provider.getBindings().find((b) => b.key === 'a')?.name).toBe('Test Binding 2');
	});
});
