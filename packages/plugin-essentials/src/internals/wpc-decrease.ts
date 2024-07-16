import { type ILibreReaderPluginDependencies, WPC_ID } from '@libre-reader/core';

export async function decreaseWPC({ settings, context }: ILibreReaderPluginDependencies) {
	await settings.updateEntry(WPC_ID, { value: context.wordsPerCycle - 1 });
}
