import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type ILibreReaderStorage, createReader, definePlugin } from '../src/index.ts';
import type { LibreReader } from '../src/reader.ts';
import { createMockStorage } from './__mocks__/storage.ts';

describe('plugins', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;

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
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;

		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should create a plugin with the given name and setup function', () => {
		const mockSetupFn = vi.fn();
		const plugin = definePlugin(mockSetupFn)();
		expect(plugin.id).toBeDefined();
		expect(typeof plugin.id).toBe('symbol');
		expect(plugin.setup).toBeInstanceOf(Function);
	});

	it('should pass the config to the setup function along with the reader', () => {
		const mockSetupFn = vi.fn();
		const config = {
			foo: 'bar',
			bar: true,
			baz: 42,
		};
		const plugin = definePlugin(mockSetupFn)(config);
		plugin.setup(reader);
		expect(mockSetupFn).toHaveBeenCalledWith(reader, config);
	});

	describe('install', () => {
		it('should install a plugin correctly', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.plugins.install(plugin);
			expect(reader.plugins.getAll().find((p) => p.id === plugin.id)).toBeDefined();
		});

		it('should throw an error when installing a plugin in a non-browser environment', () => {
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).window = undefined;
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).document = undefined;

			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			expect(reader.plugins.install(plugin)).rejects.toThrow(/browser environment/gi);
		});

		it('should call the setup function when installing a plugin', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.plugins.install(plugin);
			// @ts-ignore
			// biome-ignore lint/performance/noDelete: <explanation>
			delete reader.plugins; // TODO: pass entire reader to the plugins
			expect(mockSetupFn).toHaveBeenCalledWith(expect.objectContaining(reader), undefined);
		});
	});

	describe('uninstall', () => {
		it('should uninstall a plugin', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.plugins.install(plugin);
			expect(reader.plugins.getAll()).toHaveLength(1);
			reader.plugins.uninstall(plugin);
			expect(reader.plugins.getAll()).toHaveLength(0);
		});
	});

	describe('dispose', () => {
		it('should uninstall all the installed plugins', async () => {
			const mockSetupFn1 = vi.fn();
			const mockSetupFn2 = vi.fn();
			const plugin1 = definePlugin(mockSetupFn1)();
			const plugin2 = definePlugin(mockSetupFn2)();
			await reader.plugins.install(plugin1);
			await reader.plugins.install(plugin2);
			expect(reader.plugins.getAll()).toHaveLength(2);
			reader.plugins.dispose();
			expect(reader.plugins.getAll()).toHaveLength(0);
		});
	});
});
