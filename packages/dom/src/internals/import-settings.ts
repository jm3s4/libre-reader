import {
	DB_STORE_SETTINGS,
	DB_STORE_SETTINGS_KEY,
	type LibreReader,
	type StoredSettingsField,
} from '@libre-reader/core';

export async function importSettings(reader: LibreReader) {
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
		const importedSettings: StoredSettingsField[] = JSON.parse(fileContents);

		if (reader.storageManager) {
			reader.storageManager.put({
				store: DB_STORE_SETTINGS,
				key: DB_STORE_SETTINGS_KEY,
				value: importedSettings,
			});

			window.location.reload();
		} else {
			for (const field of importedSettings) {
				reader.api.settings?.updateField(field.id, { value: field.value, metadata: field.metadata });
			}
		}
	} catch (error) {
		throw new Error('Failed to import settings.', { cause: error });
	}
}
