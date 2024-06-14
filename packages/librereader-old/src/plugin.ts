import type { LibreReader } from './reader.ts';

export type PluginTeardownFn = () => void;

export type PluginSetupFn<T> = (reader: LibreReader, config?: T) => PluginTeardownFn | void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type Plugin<T = any> = {
	name: string;
	setup: PluginSetupFn<T>;
};

export class LibreReaderPluginManager {
	#reader: LibreReader;
	#plugins: Plugin[] = [];
	#trackedPlugins: { plugin: Plugin; teardownFn: PluginTeardownFn }[] = [];

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	register(plugin: Plugin) {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader plugins can only be used in browser environments. Make sure your components are mounted before registering any plugins.',
			);
		}

		if (this.#plugins.some((p) => p.name === plugin.name)) {
			throw new Error(`Plugin ${plugin.name} is already registered.`);
		}

		const teardownFn = plugin.setup(this.#reader);
		if (teardownFn) {
			this.#trackedPlugins.push({ plugin, teardownFn });
		}

		this.#plugins.push(plugin);
	}

	unregister(name: string) {
		const idx = this.#plugins.findIndex((p) => p.name === name);
		if (idx !== -1) {
			const { teardownFn } = this.#trackedPlugins[idx];
			teardownFn?.();

			this.#plugins.splice(idx, 1);
			this.#trackedPlugins.splice(idx, 1);
		}
	}
}

export function definePlugin<T>(name: string, setupFn: PluginSetupFn<T>): (config?: T) => Plugin<T> {
	return (config) => ({
		name,
		setup: (reader) => setupFn(reader, config),
	});
}
