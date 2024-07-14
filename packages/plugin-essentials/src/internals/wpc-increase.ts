import { type LibreReader, WPC_ID } from '@libre-reader/core';

export async function increaseWPC(reader: LibreReader) {
	await reader.settings.updateEntry(WPC_ID, { value: reader.wpc + 1 });
}
