import { type ILibreReaderPluginDependencies, WPM_ID } from '@libre-reader/core';

export async function decreaseWPM({ settings, context }: ILibreReaderPluginDependencies) {
	await settings.updateEntry(WPM_ID, { value: context.wordsPerMinute - 25 });
}
