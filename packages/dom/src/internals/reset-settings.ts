import { DB_STORE_SETTINGS, type LibreReader } from '@libre-reader/core';

export function resetSettings(reader: LibreReader) {
	reader.storageManager?.clear({ store: DB_STORE_SETTINGS });
	window.location.reload();
}
