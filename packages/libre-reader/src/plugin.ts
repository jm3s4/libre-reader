import type { LibreReader } from './reader.ts';

/**
 * A function to clean up resources and unload event listeners when a plugin is deactivated.
 * Called when `LibreReaderPluginManager.unload` or `LibreReaderPluginManager.dispose` is invoked.
 */
export type LibreReaderPluginTeardownFn = () => void;

/**
 * A function that initializes a LibreReader plugin.
 *
 * @param reader - The LibreReader instance, providing access to the reader's context.
 * @param config - Optional configuration object specific to the plugin.
 * @returns An optional teardown function to clean up resources when the plugin is deactivated.
 */
export type LibreReaderPluginSetupFn<T = unknown> = (
	reader: LibreReader,
	config?: T,
) => LibreReaderPluginTeardownFn | void;

/**
 * Represents a LibreReader plugin that extends the core functionality of LibreReader.
 *
 * @typeParam T Optional type for the plugin's configuration object.
 */
export type LibreReaderPlugin<T = unknown> = {
	name: string;
	setup: LibreReaderPluginSetupFn<T>;
};

/**
 * A utility function to create a LibreReader plugin factory.
 *
 * @typeParam T Optional type for the plugin's configuration object.
 * @param name The name of the plugin.
 * @param setupFn The setup function for the plugin.
 * @returns A function that accepts an optional configuration object and returns a LibreReaderPlugin.
 */
export function definePlugin<T>(
	name: string,
	setupFn: LibreReaderPluginSetupFn<T>,
): (config?: T) => LibreReaderPlugin<T> {
	return (config) => ({ name, setup: (reader) => setupFn(reader, config) });
}

/**
 * Manages the registration, unregistration, and lifecycle of LibreReader plugins.
 * Ensures plugins are only used in browser environments where the `window` object exists.
 */
export class LibreReaderPluginManager {
	#reader: LibreReader;
	#plugins: Map<string, LibreReaderPlugin> = new Map();
	#teardownFns: Map<string, LibreReaderPluginTeardownFn> = new Map();

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	/**
	 * Retrieves a loaded plugin by its name.
	 * @param name The name of the plugin to retrieve.
	 * @returns The plugin if found, or `undefined` if not loaded.
	 */
	get(name: string): LibreReaderPlugin | undefined {
		return this.#plugins.get(name);
	}

	/**
	 * Loads a LibreReader plugin.
	 * @param plugin The plugin to load.
	 * @throws Error if attempting to load in a non-browser environment or if a plugin with the same name is already loaded.
	 */
	load(plugin: LibreReaderPlugin) {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader plugins can only be used in browser environments. Make sure your components are mounted before registering any plugins.',
			);
		}

		if (this.#plugins.has(plugin.name)) {
			throw new Error(`Plugin ${plugin.name} is already loaded.`);
		}

		const teardownFn = plugin.setup(this.#reader);
		if (teardownFn) {
			this.#teardownFns.set(plugin.name, teardownFn);
		}

		this.#plugins.set(plugin.name, plugin);
	}

	/**
	 * Unloads a LibreReader plugin by its name.
	 * @param name The name of the plugin to unload.
	 */
	unload(name: string) {
		const teardownFn = this.#teardownFns.get(name);
		if (teardownFn) {
			teardownFn();
			this.#teardownFns.delete(name);
		}

		this.#plugins.delete(name);
	}

	/**
	 * Disposes all loaded plugins, invoking their teardown functions if available.
	 */
	dispose() {
		for (const pluginName of this.#plugins.keys()) {
			this.unload(pluginName);
		}
	}
}
