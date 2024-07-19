import { type LibreReader, WPM_ID } from '@libre-reader/core';

export async function decreaseWPM({ settings, context }: LibreReader) {
	settings.updateEntry(WPM_ID, { value: context.wordsPerMinute - 25 });
}
