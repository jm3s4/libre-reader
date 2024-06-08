import type { Reader } from './reader.ts';

// biome-ignore lint/suspicious/noExplicitAny:
export interface LibreReaderPlugin<ConfigType = any> {
	setup: (reader: Reader, config?: ConfigType) => void;
	teardown?: (reader: Reader, config?: ConfigType) => void;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
export function definePlugin<ConfigType = any>(
	setupFn: (reader: Reader, config?: ConfigType) => void,
	teardownFn?: (reader: Reader, config?: ConfigType) => void,
): (config?: ConfigType) => LibreReaderPlugin<ConfigType> {
	return (config) => ({
		setup: (reader) => setupFn(reader, config),
		teardown: (reader) => teardownFn?.(reader, config),
	});
}
