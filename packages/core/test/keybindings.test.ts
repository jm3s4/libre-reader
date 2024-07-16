import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KeyBinding } from '../src/keybindings.ts';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

describe('keybindings', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;
	let binding1: KeyBinding;
	let binding2: KeyBinding;

	beforeEach(async () => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		mockStorage = await createMockStorage();

		reader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});

		binding1 = {
			id: 'a',
			key: 'a',
			name: 'Test Binding',
			command: vi.fn(),
		};

		binding2 = {
			id: 'b',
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

		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should not bind a key if the key is empty', () => {
		reader.keyBindings.bind({
			id: 'a',
			key: '',
			name: 'Test Binding',
			command: vi.fn(),
		});
		expect(reader.keyBindings.isBound('')).toBe(false);
	});

	it('should not bind a key if the name is empty', () => {
		reader.keyBindings.bind({
			id: 'a',
			key: 'a',
			name: '',
			command: vi.fn(),
		});
		expect(reader.keyBindings.isBound('a')).toBe(false);
	});

	it('should not bind a key if the command is not a function', () => {
		reader.keyBindings.bind({
			id: 'a',
			key: 'a',
			name: 'Test Binding',
			command: null,
		} as unknown as KeyBinding);
		expect(reader.keyBindings.isBound('a')).toBe(false);
	});

	it('should bind a key', () => {
		reader.keyBindings.bind(binding1);
		expect(reader.keyBindings.isBound('a')).toBe(true);
	});

	it('should unbind a key', () => {
		reader.keyBindings.bind(binding1);
		expect(reader.keyBindings.isBound('a')).toBe(true);

		reader.keyBindings.unbind('a');
		expect(reader.keyBindings.isBound('a')).toBe(false);
	});

	it('should not overwrite an existing binding if overwrite is not set to true', () => {
		binding1 = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};
		reader.keyBindings.bind(binding1);

		binding2 = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 2',
			command: vi.fn(),
		};
		reader.keyBindings.bind(binding2);

		expect(reader.keyBindings.getAll().find((b) => b.key === 'a')?.name).toBe('Test Binding 1');
	});
});
