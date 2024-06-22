import type { LibreReader } from './reader.ts';

export type LibreReaderPluginTeardownFn = () => void;

export type LibreReaderPluginSetupFn<T> = (reader: LibreReader, config?: T) => LibreReaderPluginTeardownFn | void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type LibreReaderPlugin<T = any> = {
	name: string;
	setup: LibreReaderPluginSetupFn<T>;
};

export class LibreReaderPluginManager {
	#reader: LibreReader;
	#plugins: LibreReaderPlugin[] = [];
	#trackedPlugins: { plugin: LibreReaderPlugin; teardownFn: LibreReaderPluginTeardownFn }[] = [];

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	register(plugin: LibreReaderPlugin) {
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
		const index = this.#plugins.findIndex((p) => p.name === name);
		if (index !== -1) {
			const { teardownFn } = this.#trackedPlugins[index];
			teardownFn?.();

			this.#plugins.splice(index, 1);
			this.#trackedPlugins.splice(index, 1);
		}
	}

	dispose() {
		for (const { teardownFn } of this.#trackedPlugins) {
			teardownFn?.();
		}
	}
}

export function definePlugin<T>(
	name: string,
	setupFn: LibreReaderPluginSetupFn<T>,
): (config?: T) => LibreReaderPlugin<T> {
	return (config) => ({
		name,
		setup: (reader) => setupFn(reader, config),
	});
}
