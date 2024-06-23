import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReader, definePlugin } from '../src';
import { LibreReaderPluginManager } from '../src/plugin.ts';
import type { LibreReader } from '../src/reader.ts';

describe('definePlugin', () => {
	let readerCore: LibreReader;

	beforeEach(() => {
		readerCore = createReader({ nodes: [] }).__ref__;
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
		plugin.setup(readerCore);
		expect(mockSetupFn).toHaveBeenCalledWith(readerCore, config);
	});
});

describe('LibreReaderPluginManager', () => {
	let pluginManager: LibreReaderPluginManager;

	beforeEach(() => {
		const jsdom = new JSDOM('<!doctype html><html><body></body></html>');
		global.window = jsdom.window as unknown as Window & typeof globalThis;
		global.document = window.document;

		const readerCore = createReader({ nodes: [] }).__ref__;

		pluginManager = new LibreReaderPluginManager(readerCore);
	});

	afterEach(() => {
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).window = undefined;
		// biome-ignore lint/suspicious/noExplicitAny: <explanation>
		(global as any).document = undefined;
	});

	describe('register', () => {
		it('should register a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.register(plugin);
			expect(pluginManager.get('test')).toBe(plugin);
		});

		it('should throw an error when registering a plugin with a duplicate name', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.register(plugin);
			expect(() => pluginManager.register(plugin)).toThrow(/already registered/gi);
		});

		it('should throw an error when registering a plugin in a non-browser environment', () => {
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).window = undefined;
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).document = undefined;

			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			expect(() => pluginManager.register(plugin)).toThrow(/browser environments/gi);
		});

		it('should call the setup function when registering a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.register(plugin);
			expect(mockSetupFn).toHaveBeenCalledWith({}, undefined);
		});

		it('should store the teardown function if provided', () => {
			const mockTeardownFn = vi.fn();
			const plugin = definePlugin('test', () => mockTeardownFn)();
			pluginManager.register(plugin);
			pluginManager.unregister('test');
			expect(mockTeardownFn).toHaveBeenCalled();
		});
	});

	describe('unregister', () => {
		it('should unregister a plugin', () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin('test', mockSetupFn)();
			pluginManager.register(plugin);
			pluginManager.unregister('test');
			expect(pluginManager.get('test')).toBeUndefined();
		});

		it('should call the teardown function when unregistering', () => {
			const mockTeardownFn = vi.fn();
			const plugin = definePlugin('test', () => mockTeardownFn)();
			pluginManager.register(plugin);
			pluginManager.unregister('test');
			expect(mockTeardownFn).toHaveBeenCalled();
		});

		it('should do nothing when unregistering a non-existent plugin', () => {
			expect(() => pluginManager.unregister('non-existent')).not.toThrow();
		});
	});

	describe('dispose', () => {
		it('should unregister all plugins', () => {
			const mockSetupFn1 = vi.fn();
			const mockSetupFn2 = vi.fn();
			const plugin1 = definePlugin('test1', mockSetupFn1)();
			const plugin2 = definePlugin('test2', mockSetupFn2)();
			pluginManager.register(plugin1);
			pluginManager.register(plugin2);
			pluginManager.dispose();
			expect(pluginManager.get('test1')).toBeUndefined();
			expect(pluginManager.get('test2')).toBeUndefined();
		});

		it('should call all teardown functions', () => {
			const mockTeardownFn1 = vi.fn();
			const mockTeardownFn2 = vi.fn();
			const plugin1 = definePlugin('test1', () => mockTeardownFn1)();
			const plugin2 = definePlugin('test2', () => mockTeardownFn2)();
			pluginManager.register(plugin1);
			pluginManager.register(plugin2);
			pluginManager.dispose();
			expect(mockTeardownFn1).toHaveBeenCalled();
			expect(mockTeardownFn2).toHaveBeenCalled();
		});
	});
});
