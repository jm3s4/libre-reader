import type { ILibreReaderPluginDependencies } from '@libre-reader/core';
import type { PluginBackupConfigItem } from './types.ts';

export async function importStore(deps: ILibreReaderPluginDependencies, item: PluginBackupConfigItem) {
	try {
		const fileInput = document.createElement('input');
		fileInput.type = 'file';
		fileInput.accept = 'application/json';
		fileInput.click();

		const file = await new Promise<File | null>((resolve) => {
			fileInput.onchange = (event) => {
				const files = (event.target as HTMLInputElement).files;
				resolve(files?.[0] ?? null);
			};
		});

		if (!file) {
			return;
		}

		const fileContents = await file.text();
		const jsonData = JSON.parse(fileContents);

		for (const jsonItem of jsonData) {
			await item.importCallback(deps, jsonItem);
		}

		window.location.reload();
	} catch (error) {
		throw new Error('Failed to import settings.', { cause: error });
	}
}
