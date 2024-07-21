import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { KeyBinding } from '../../src/providers/keybindings.ts';
import type { LibreReader } from '../../src/reader.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('keybindings', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = await createMockReader();
	});

	afterEach(async () => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;

		await reader.dispose();
	});

	it('does not bind a key if the id is empty', () => {
		expect(() =>
			reader.providers.keyBindings.bind({
				id: '',
				key: 'a',
				name: 'Test Binding',
				command: vi.fn(),
			}),
		).toThrowError(/without an id/gi);
	});

	it('does not bind a key if the key is empty', () => {
		expect(() =>
			reader.providers.keyBindings.bind({
				id: 'a',
				key: '',
				name: 'Test Binding',
				command: vi.fn(),
			}),
		).toThrowError(/without a key/gi);
	});

	it('does not bind a key if the name is empty', () => {
		expect(() =>
			reader.providers.keyBindings.bind({
				id: 'a',
				key: 'a',
				name: '',
				command: vi.fn(),
			}),
		).toThrowError(/without a name/gi);
	});

	it('does not bind a key if the command is not a function', () => {
		expect(() =>
			reader.providers.keyBindings.bind({
				id: 'a',
				key: 'a',
				name: 'Test Binding',
				command: null,
			} as unknown as KeyBinding),
		).toThrowError(/without a command/gi);
	});

	it('does not bind a key if the id already exists', () => {
		const testBinding = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};
		reader.providers.keyBindings.bind(testBinding);
		expect(() =>
			reader.providers.keyBindings.bind({
				id: 'a',
				key: 'b',
				name: 'Test Binding 2',
				command: vi.fn(),
			}),
		).toThrowError(/same id/gi);
	});

	it('binds a new key', () => {
		const testBinding = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};

		reader.providers.keyBindings.bind(testBinding);
		expect(reader.providers.keyBindings.isBound('a')).toBe(true);
	});

	it('unbinds an existing key', () => {
		const testBinding = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};

		reader.providers.keyBindings.bind(testBinding);
		expect(reader.providers.keyBindings.isBound('a')).toBe(true);

		reader.providers.keyBindings.unbind('a');
		expect(reader.providers.keyBindings.isBound('a')).toBe(false);
	});

	it('does not overwrite an existing binding', () => {
		const testBinding1 = {
			id: 'a',
			key: 'a',
			name: 'Test Binding 1',
			command: vi.fn(),
		};
		reader.providers.keyBindings.bind(testBinding1);

		const testBinding2 = {
			id: 'b',
			key: 'a',
			name: 'Test Binding 2',
			command: vi.fn(),
		};
		reader.providers.keyBindings.bind(testBinding2);

		expect(reader.providers.keyBindings.getAll().find((b) => b.key === 'a')?.name).toBe('Test Binding 1');
	});
});
