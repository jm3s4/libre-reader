import {
	DB_STORE_SETTINGS,
	DB_STORE_SETTINGS_KEY,
	type LibreReader,
	type StoredSettingsEntry,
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
		const importedEntries: StoredSettingsEntry[] = JSON.parse(fileContents);

		if (reader.storage) {
			reader.storage.put({
				store: DB_STORE_SETTINGS,
				key: DB_STORE_SETTINGS_KEY,
				value: importedEntries,
			});

			window.location.reload();
		} else {
			for (const entry of importedEntries) {
				reader.settings.updateEntry(entry.id, { value: entry.value });
			}
		}
	} catch (error) {
		throw new Error('Failed to import settings.', { cause: error });
	}
}
