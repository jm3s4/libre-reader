import { type ILibreReaderPluginDependencies, WPM_ID } from '@libre-reader/core';

export async function increaseWPM({ settings, context }: ILibreReaderPluginDependencies) {
	await settings.updateEntry(WPM_ID, { value: context.wordsPerMinute + 25 });
}
