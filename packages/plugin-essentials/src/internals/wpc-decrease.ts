import { DEFAULT_WPC, type LibreReader, type SettingsEntryNumber, WPC_ID } from '@libre-reader/core';

export function decreaseWPC(reader: LibreReader) {
	const current = reader.settings.getEntry<SettingsEntryNumber>(WPC_ID)?.value ?? DEFAULT_WPC;
	reader.settings.updateEntry(WPC_ID, { value: current - 1 });
}
