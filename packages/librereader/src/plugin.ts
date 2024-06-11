import type { LibreReader } from './index.ts';

export type PluginTeardownFn = (reader: LibreReader) => void;

export type PluginSetupFn<T> = (reader: LibreReader, config?: T) => PluginTeardownFn | void;

export interface LibreReaderPlugin<T = unknown> {
	setup: PluginSetupFn<T>;
}

export function definePlugin<T>(setupFn: PluginSetupFn<T>): (config?: T) => LibreReaderPlugin<T> {
	return (config) => ({
		setup: (reader) => setupFn(reader, config),
	});
}
