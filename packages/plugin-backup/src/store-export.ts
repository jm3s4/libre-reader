import type { ILibreReaderPluginDependencies } from '@libre-reader/core';
import { downloadFile } from './download-file.ts';
import type { PluginBackupConfigItem } from './types.ts';

export async function exportStore(deps: ILibreReaderPluginDependencies, item: PluginBackupConfigItem) {
	const filename = item.exportFileName ?? 'libre-reader';

	try {
		const stored = await deps.storage?.getAll(item.store);
		const blob = new Blob([JSON.stringify(stored, undefined, 4)], { type: 'application/json' });
		const file = new File([blob], `${filename}.json`, { type: 'application/json' });
		downloadFile(file);
	} catch (error) {
		throw new Error('Failed to export store.', { cause: error });
	}
}
