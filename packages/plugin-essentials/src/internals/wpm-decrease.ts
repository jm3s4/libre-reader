import { type LibreReader, WPM_ID } from '@libre-reader/core';

export async function decreaseWPM(reader: LibreReader) {
	await reader.settings.updateEntry(WPM_ID, { value: reader.wpm - 25 });
}
