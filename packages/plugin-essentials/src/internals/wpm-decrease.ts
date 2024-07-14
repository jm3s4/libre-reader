import { DEFAULT_WPM, type LibreReader, type SettingsEntryNumber, WPM_ID } from '@libre-reader/core';

export async function decreaseWPM(reader: LibreReader) {
	const current = reader.settings.getEntry<SettingsEntryNumber>(WPM_ID)?.value ?? DEFAULT_WPM;
	await reader.settings.updateEntry(WPM_ID, { value: current - 25 });
}
