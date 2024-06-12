import type { LibreReader } from './index.ts';

export type PluginTeardownFn = (reader: LibreReader) => void;

export type PluginSetupFn<T> = (reader: LibreReader, config?: T) => PluginTeardownFn | void;

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export interface LibreReaderPlugin<T = any> {
	setup: PluginSetupFn<T>;
}

export function definePlugin<T>(setupFn: PluginSetupFn<T>): (config?: T) => LibreReaderPlugin<T> {
	return (config) => ({
		setup: (reader) => setupFn(reader, config),
	});
}
