import type { LibreReader } from './reader.ts';

/**
 * A function that initializes a LibreReader plugin.
 *
 * @param reader - The LibreReader instance, providing access to the reader's context.
 * @param config - Optional configuration object specific to the plugin.
 */
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type LibreReaderPluginSetupFn<T = any> = (reader: LibreReader, config?: T) => void | Promise<void>;

/**
 * Represents a LibreReader plugin that extends the core functionality of LibreReader.
 *
 * @typeParam T Optional type for the plugin's configuration object.
 */
// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type LibreReaderPlugin<T = any> = {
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
	return (config) => ({
		name,
		setup: (reader) => setupFn(reader, config),
	});
}

/**
 * Manages the registration, unregistration, and lifecycle of LibreReader plugins.
 * Ensures plugins are only used in browser environments where the `window` object exists.
 */
export class LibreReaderPluginManager {
	#reader: LibreReader;
	#plugins: Map<string, LibreReaderPlugin> = new Map();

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
	async load(plugin: LibreReaderPlugin) {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader plugins can only be loaded in browser environments. Make sure your components are mounted before registering any plugins.',
			);
		}

		if (this.#plugins.has(plugin.name)) {
			throw new Error(`Plugin ${plugin.name} is already loaded.`);
		}

		await plugin.setup(this.#reader);

		this.#plugins.set(plugin.name, plugin);
	}

	/**
	 * Unloads a LibreReader plugin by its name.
	 * @param name The name of the plugin to unload.
	 */
	unload(name: string) {
		this.#plugins.delete(name);
	}

	/**
	 * Disposes all loaded plugins.
	 */
	dispose() {
		for (const pluginName of this.#plugins.keys()) {
			this.unload(pluginName);
		}
	}
}
