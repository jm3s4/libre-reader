import { getContext } from '../context-manager.ts';
import type { LibreReader } from '../reader.ts';

type PluginId = symbol;

type PluginCleanupFn = () => void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type PluginConfigType = any;

type PluginSetupFn<ConfigType = PluginConfigType> = (
	reader: LibreReader,
	config?: ConfigType,
) => void | Promise<void> | PluginCleanupFn | Promise<PluginCleanupFn>;

export type Plugin<ConfigType = PluginConfigType> = {
	readonly id: PluginId;
	setup: PluginSetupFn<ConfigType>;
};

export function definePlugin<ConfigType>(
	setupFn: PluginSetupFn<ConfigType>,
): (config?: ConfigType) => Plugin<ConfigType> {
	return (config) => ({
		id: Symbol(),
		setup: (reader) => setupFn(reader, config),
	});
}

export class LibreReaderPluginsProvider {
	#reader: LibreReader;
	#plugins = new Map<PluginId, Plugin>();
	#cleanupFunctions = new Map<PluginId, PluginCleanupFn>();

	constructor() {
		this.#reader = getContext('reader');
	}

	getAll() {
		return Array.from(this.#plugins.values());
	}

	async install(plugin: Plugin) {
		this.#ensureBrowserEnvironment();

		const cleanupFn = await plugin.setup(this.#reader);
		if (cleanupFn) {
			this.#cleanupFunctions.set(plugin.id, await this.#normalizeCleanupFn(cleanupFn));
		}

		this.#plugins.set(plugin.id, plugin);

		this.#reader.events.emit('plugins:install', plugin);
	}

	uninstall(plugin: Plugin) {
		const cleanupFn = this.#cleanupFunctions.get(plugin.id);
		if (cleanupFn) {
			cleanupFn();
			this.#cleanupFunctions.delete(plugin.id);
		}

		this.#plugins.delete(plugin.id);

		this.#reader.events.emit('plugins:uninstall', plugin);
	}

	dispose() {
		for (const plugin of this.#plugins.values()) {
			this.uninstall(plugin);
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
