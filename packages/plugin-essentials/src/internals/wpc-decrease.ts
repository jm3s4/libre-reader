import { type LibreReader, WPC_ID } from '@libre-reader/core';

export async function decreaseWPC({ settings, context }: LibreReader) {
	settings.updateEntry(WPC_ID, { value: context.wordsPerCycle - 1 });
}
