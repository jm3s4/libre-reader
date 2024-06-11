import type { LibreReader } from '../reader.ts';

// biome-ignore lint/suspicious/noExplicitAny:
export interface LibreReaderPlugin<ConfigType = any> {
	setup: (reader: LibreReader, config?: ConfigType) => void;
	teardown?: (reader: LibreReader, config?: ConfigType) => void;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export function definePlugin<ConfigType = any>(
	setupFn: (reader: LibreReader, config?: ConfigType) => void,
	teardownFn?: (reader: LibreReader, config?: ConfigType) => void,
): (config?: ConfigType) => LibreReaderPlugin<ConfigType> {
	return (config) => ({
		setup: (reader) => setupFn(reader, config),
		teardown: (reader) => teardownFn?.(reader, config),
	});
}
