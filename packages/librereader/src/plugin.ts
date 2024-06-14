import type { ILibreReader } from './reader.ts';

export type LibreReaderPluginTeardownFn = () => void;

export type LibreReaderPluginSetupFn<T> = (reader: ILibreReader, config?: T) => LibreReaderPluginTeardownFn | void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export type LibreReaderPlugin<T = any> = {
	name: string;
	setup: LibreReaderPluginSetupFn<T>;
};

export class LibreReaderPluginManager {
	#reader: ILibreReader;
	#plugins: LibreReaderPlugin[] = [];
	#trackedPlugins: { plugin: LibreReaderPlugin; teardownFn: LibreReaderPluginTeardownFn }[] = [];

	constructor(reader: ILibreReader) {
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
		const idx = this.#plugins.findIndex((p) => p.name === name);
		if (idx !== -1) {
			const { teardownFn } = this.#trackedPlugins[idx];
			teardownFn?.();

			this.#plugins.splice(idx, 1);
			this.#trackedPlugins.splice(idx, 1);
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
