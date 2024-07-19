import {
	DEFAULT_WPC,
	DEFAULT_WPM,
	type LibreReader,
	type SettingsEntry,
	type StoreSettingsEntry,
	WPC_ID,
	WPM_ID,
} from '@libre-reader/core';

export async function setupSettings(reader: LibreReader) {
	const defaultEntries: SettingsEntry[] = [
		{
			id: WPM_ID,
			type: 'number',
			label: 'Words per minute',
			htmlLabelHint:
				'This control lets you set your desired reading speed, ranging from a leisurely 25 words to an accelerated 1500 words per minute. Find the pace that suits you best for an enjoyable reading experience.',
			htmlHelpText: '<a href="#">Find your reading pace</a>',
			min: 25,
			max: 1500,
			step: 25,
			value: DEFAULT_WPM,
		},
		{
			id: WPC_ID,
			type: 'number',
			label: 'Words per cycle',
			htmlLabelHint:
				'With this control, you can set the chunk of words you see at once during each reading cycle. Set it from a focused single word to a broader view of up to five words.',
			min: 1,
			max: 5,
			step: 1,
			value: DEFAULT_WPC,
		},
	];

	for (const entry of defaultEntries) {
		const storedEntry = await reader.storage.get<StoreSettingsEntry>('settings', entry.id);
		reader.settings.addEntry({ ...entry, value: storedEntry?.value ?? entry.value } as SettingsEntry);
	}
}
