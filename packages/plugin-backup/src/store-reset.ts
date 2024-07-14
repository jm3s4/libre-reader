import type { LibreReader } from '@libre-reader/core';
import type { PluginBackupConfigItem } from './types.ts';

export async function resetStore(reader: LibreReader, item: PluginBackupConfigItem) {
	await reader.storage?.clear({ store: item.store });
	window.location.reload();
}
