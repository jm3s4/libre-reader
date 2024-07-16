import type { ILibreReaderPluginDependencies } from '@libre-reader/core';
import type { PluginBackupConfigItem } from './types.ts';

export async function resetStore(deps: ILibreReaderPluginDependencies, item: PluginBackupConfigItem) {
	await deps.storage?.clear(item.store);
	window.location.reload();
}
