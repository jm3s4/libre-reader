import type { LibreReader } from '@libre-reader/core';
import { downloadFile } from './download-file.ts';
import type { PluginBackupConfigItem } from './types.ts';

export async function exportStore(reader: LibreReader, item: PluginBackupConfigItem) {
	const filename = `libre-reader-${item.store.toLowerCase()}.json`;

	try {
		const stored = await reader.storage?.getAll({ store: item.store });
		const blob = new Blob([JSON.stringify(stored, undefined, 4)], { type: 'application/json' });
		const file = new File([blob], filename, { type: 'application/json' });
		downloadFile(file);
	} catch (error) {
		throw new Error('Failed to export store.', { cause: error });
	}
}
