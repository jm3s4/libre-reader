import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader, definePlugin } from '../src/index.ts';
import { LibreReaderPluginManager } from '../src/plugin.ts';
import type { LibreReader } from '../src/reader.ts';

describe('definePlugin', () => {
	let reader: LibreReader;

	beforeEach(() => {
		reader = createReader({ nodes: [] });
	});

	it('should create a plugin with the given name and setup function', () => {
		const mockSetupFn = vi.fn();
		const plugin = definePlugin('test', mockSetupFn)();
		expect(plugin.name).toBe('test');
		expect(plugin.setup).toBeInstanceOf(Function);
	});

	it('should pass the config to the setup function along with the reader', () => {
		const mockSetupFn = vi.fn();
		const config = {
			foo: 'bar',
			bar: true,
			baz: 42,
		};
		const plugin = definePlugin('test', mockSetupFn)(config);
		plugin.setup(reader);
		expect(mockSetupFn).toHaveBeenCalledWith(reader, config);
	});
});

describe('LibreReaderPluginManager', () => {
	let pluginManager: LibreReaderPluginManager;
	let reader: LibreReader;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		reader = createReader({ nodes: [] });

		pluginManager = new LibreReaderPluginManager(reader);
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	describe('load', () => {
		it('should load a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.load(plugin);
			expect(pluginManager.get('test')).toBe(plugin);
		});

		it('should throw an error when loading a plugin with a duplicate name', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.load(plugin);
			expect(() => pluginManager.load(plugin)).toThrow(/already loaded/gi);
		});

		it('should throw an error when loading a plugin in a non-browser environment', () => {
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).window = undefined;
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).document = undefined;

			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			expect(() => pluginManager.load(plugin)).toThrow(/browser environments/gi);
		});

		it('should call the setup function when loading a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.load(plugin);
			expect(mockSetupFn).toHaveBeenCalledWith(reader, undefined);
		});
	});

	describe('unload', () => {
		it('should unload a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.load(plugin);
			pluginManager.unload('test');
			expect(pluginManager.get('test')).toBeUndefined();
		});

		it('should do nothing when unloading a non-existent plugin', () => {
			expect(() => pluginManager.unload('non-existent')).not.toThrow();
		});
	});

	describe('dispose', () => {
		it('should unload all plugins', () => {
			const mockSetupFn1 = vi.fn();
			const mockSetupFn2 = vi.fn();
			const plugin1 = definePlugin('test1', mockSetupFn1)();
			const plugin2 = definePlugin('test2', mockSetupFn2)();
			pluginManager.load(plugin1);
			pluginManager.load(plugin2);
			pluginManager.dispose();
			expect(pluginManager.get('test1')).toBeUndefined();
			expect(pluginManager.get('test2')).toBeUndefined();
		});
	});
});
