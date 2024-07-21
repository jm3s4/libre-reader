import { JSDOM } from 'jsdom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type LibreReader, definePlugin } from '../../src';
import { createMockReader } from '../__mocks__/reader';

describe('plugins', () => {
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

	it('creates a plugin with the given name and setup function', () => {
		const mockSetupFn = vi.fn();
		const plugin = definePlugin(mockSetupFn)();
		expect(plugin.id).toBeDefined();
		expect(typeof plugin.id).toBe('symbol');
		expect(plugin.setup).toBeInstanceOf(Function);
	});

	it('passes the config to the setup function along with the reader', () => {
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
		it('installs a plugin correctly', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.providers.plugins.install(plugin);
			expect(reader.providers.plugins.getAll().find((p) => p.id === plugin.id)).toBeDefined();
		});

		it('throws an error when installing a plugin in a non-browser environment', () => {
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).window = undefined;
			// biome-ignore lint/suspicious/noExplicitAny: <explanation>
			(global as any).document = undefined;

			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			expect(reader.providers.plugins.install(plugin)).rejects.toThrow(/browser environment/gi);
		});

		it('calls the setup function when installing a plugin', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.providers.plugins.install(plugin);
			expect(mockSetupFn).toHaveBeenCalledWith(reader, undefined);
		});
	});

	describe('uninstall', () => {
		it('uninstalls a plugin', async () => {
			const mockSetupFn = vi.fn();
			const plugin = definePlugin(mockSetupFn)();
			await reader.providers.plugins.install(plugin);
			expect(reader.providers.plugins.getAll()).toHaveLength(1);
			reader.providers.plugins.uninstall(plugin);
			expect(reader.providers.plugins.getAll()).toHaveLength(0);
		});
	});

	describe('dispose', () => {
		it('uninstalls all the plugins', async () => {
			const mockSetupFn1 = vi.fn();
			const mockSetupFn2 = vi.fn();
			const plugin1 = definePlugin(mockSetupFn1)();
			const plugin2 = definePlugin(mockSetupFn2)();
			await reader.providers.plugins.install(plugin1);
			await reader.providers.plugins.install(plugin2);
			expect(reader.providers.plugins.getAll()).toHaveLength(2);
			reader.providers.plugins.dispose();
			expect(reader.providers.plugins.getAll()).toHaveLength(0);
		});
	});
});
