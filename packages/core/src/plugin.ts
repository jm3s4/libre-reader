import type { LibreReader } from './reader.ts';

type PluginId = symbol;

type PluginCleanupFn = () => void;

type PluginSetupFn<ConfigType = unknown> = (
	reader: LibreReader,
	config?: ConfigType,
) => void | Promise<void> | PluginCleanupFn | Promise<PluginCleanupFn>;

/**
 * Represents a LibreReader plugin that extends the core functionality of LibreReader.
 *
 * @typeParam T Optional type for the plugin's configuration object.
 */
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type LibreReaderPlugin<T = any> = {
	readonly id: PluginId;
	setup: PluginSetupFn<T>;
};

/**
 * A utility function to create a LibreReader plugin factory.
 *
 * @typeParam T Optional type for the plugin's configuration object.
 * @param name The name of the plugin.
 * @param setupFn The setup function for the plugin.
 * @returns A function that accepts an optional configuration object and returns a LibreReaderPlugin.
 */
export function definePlugin<T>(setupFn: PluginSetupFn<T>): (config?: T) => LibreReaderPlugin<T> {
	return (config) => ({
		id: Symbol(),
		setup: (reader) => setupFn(reader, config),
	});
}

/**
 * Manages the registration, unregistration, and lifecycle of LibreReader plugins.
 * Ensures plugins are only used in browser environments where the `window` object exists.
 */
export class LibreReaderPluginManager {
	#reader: LibreReader;
	#plugins = new Map<PluginId, LibreReaderPlugin>();
	#cleanupFunctions = new Map<PluginId, PluginCleanupFn>();

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	/**
	 * Retrieves all loaded plugins.
	 * @returns An array of all loaded plugins.
	 */
	getAll() {
		return Array.from(this.#plugins.values());
	}

	/**
	 * Loads a LibreReader plugin.
	 * @param plugin The plugin to load.
	 * @throws Error if attempting to load in a non-browser environment or if a plugin with the same name is already loaded.
	 */
	async load(plugin: LibreReaderPlugin) {
		this.#ensureBrowserEnvironment();

		const cleanupFn = await plugin.setup(this.#reader);
		if (cleanupFn) {
			this.#cleanupFunctions.set(plugin.id, await this.#normalizeCleanupFn(cleanupFn));
		}

		this.#plugins.set(plugin.id, plugin);
	}

	/**
	 * Unloads a LibreReader plugin by its name.
	 * @param plugin The plugin to unload.
	 */
	unload(plugin: LibreReaderPlugin) {
		const cleanupFn = this.#cleanupFunctions.get(plugin.id);
		if (cleanupFn) {
			cleanupFn();
			this.#cleanupFunctions.delete(plugin.id);
		}

		this.#plugins.delete(plugin.id);
	}

	/**
	 * Disposes all loaded plugins.
	 */
	dispose() {
		for (const plugin of this.#plugins.values()) {
			this.unload(plugin);
		}
	}

	#ensureBrowserEnvironment() {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader plugins can only be loaded in browser environments. Make sure your components are mounted before registering any plugins.',
			);
		}
	}

	async #normalizeCleanupFn(cleanupFn: PluginCleanupFn) {
		if (cleanupFn instanceof Promise) {
			return await cleanupFn;
		}

		return cleanupFn;
	}
}
