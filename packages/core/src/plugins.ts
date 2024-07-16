import type { ILibreReader } from './reader.ts';

export interface ILibreReaderPlugin {
	getAll(): LibreReaderPlugin[];
	install(plugin: LibreReaderPlugin): void;
	uninstall(plugin: LibreReaderPlugin): void;
	dispose(): void;
}

export interface ILibreReaderPluginDependencies extends Omit<ILibreReader, 'plugins' | 'rebootParser' | 'dispose'> {}

type PluginId = symbol;

type PluginCleanupFn = () => void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type PluginConfigType = any;

type PluginSetupFn<ConfigType = PluginConfigType> = (
	dependencies: ILibreReaderPluginDependencies,
	config?: ConfigType,
) => void | Promise<void> | PluginCleanupFn | Promise<PluginCleanupFn>;

export type LibreReaderPlugin<ConfigType = PluginConfigType> = {
	readonly id: PluginId;
	setup: PluginSetupFn<ConfigType>;
};

export function definePlugin<ConfigType>(
	setupFn: PluginSetupFn<ConfigType>,
): (config?: ConfigType) => LibreReaderPlugin<ConfigType> {
	return (config) => ({
		id: Symbol(),
		setup: (dependencies) => setupFn(dependencies, config),
	});
}

export class LibreReaderPluginsFactory implements ILibreReaderPlugin {
	#dependencies: ILibreReaderPluginDependencies;
	#plugins = new Map<PluginId, LibreReaderPlugin>();
	#cleanupFunctions = new Map<PluginId, PluginCleanupFn>();

	constructor(dependencies: ILibreReaderPluginDependencies) {
		this.#dependencies = dependencies;
	}

	getAll() {
		return Array.from(this.#plugins.values());
	}

	async install(plugin: LibreReaderPlugin) {
		this.#ensureBrowserEnvironment();

		const cleanupFn = await plugin.setup(this.#dependencies);
		if (cleanupFn) {
			this.#cleanupFunctions.set(plugin.id, await this.#normalizeCleanupFn(cleanupFn));
		}

		this.#plugins.set(plugin.id, plugin);

		this.#dependencies.hooks.emit('plugins:install', plugin);
	}

	uninstall(plugin: LibreReaderPlugin) {
		const cleanupFn = this.#cleanupFunctions.get(plugin.id);
		if (cleanupFn) {
			cleanupFn();
			this.#cleanupFunctions.delete(plugin.id);
		}

		this.#plugins.delete(plugin.id);

		this.#dependencies.hooks.emit('plugins:uninstall', plugin);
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

export function createPluginsFactory(dependencies: ILibreReaderPluginDependencies) {
	return () => {
		return new LibreReaderPluginsFactory(dependencies);
	};
}
