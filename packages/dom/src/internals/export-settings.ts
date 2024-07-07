import {
	DB_STORE_SETTINGS,
	DB_STORE_SETTINGS_KEY,
	type LibreReader,
	type StoredSettingsField,
} from '@libre-reader/core';
import { downloadFile } from './download.ts';

export async function exportSettings(reader: LibreReader) {
	let settingsToExport: StoredSettingsField[] = [];

	try {
		const stored = await reader.storageManager?.get<StoredSettingsField[]>({
			store: DB_STORE_SETTINGS,
			key: DB_STORE_SETTINGS_KEY,
		});

		if (stored) {
			settingsToExport = stored;
		} else {
			settingsToExport = (reader.api.settings?.getFields() ?? []).map((field) => ({
				id: field.id,
				value: field.value,
				metadata: field.metadata,
			}));
		}

		const blob = new Blob([JSON.stringify(settingsToExport, undefined, 4)], { type: 'application/json' });
		const file = new File([blob], 'libre-reader-settings.json', { type: 'application/json' });
		downloadFile(file);
	} catch (error) {
		throw new Error('Failed to get stored settings.', { cause: error });
	}
}
