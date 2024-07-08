import {
	type Control,
	DEFAULT_WPC,
	DEFAULT_WPM,
	type LibreReader,
	type SettingsField,
	WPC_ID,
	WPM_ID,
	definePlugin,
} from '@libre-reader/core';
import consola from 'consola';

const DEFAULT_SETTINGS: SettingsField[] = [
	{
		id: WPM_ID,
		type: 'range',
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
		type: 'range',
		label: 'Words per cycle',
		htmlLabelHint:
			'With this control, you can set the chunk of words you see at once during each reading cycle. Set it from a focused single word to a broader view of up to five words.',
		min: 1,
		max: 5,
		step: 1,
		value: DEFAULT_WPC,
	},
];

const DEFAULT_CONTROLS: Control[] = [
	// left

	// center
	{
		id: 'control-go-to-start',
		type: 'button',
		position: 'center',
		text: 'Start',
		hint: 'Go to the start of the text',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goToStart();
		},
	},
	{
		id: 'control-go-back',
		type: 'button',
		position: 'center',
		icon: 'carbon:skip-back',
		hint: 'Go to the previous word',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goBackward();
		},
	},
	{
		if: (reader: LibreReader) => reader.context.snapshot.isPlaying,
		id: 'control-pause',
		type: 'button',
		position: 'center',
		icon: 'carbon:pause',
		hint: 'Pause',
		onClick: (_, reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.context.snapshot.isPlaying,
		id: 'control-play',
		type: 'button',
		position: 'center',
		icon: 'carbon:play',
		hint: 'Play',
		onClick: (_, reader: LibreReader) => reader.play(),
	},
	{
		id: 'control-go-forward',
		type: 'button',
		position: 'center',
		icon: 'carbon:skip-forward',
		hint: 'Go to the next word',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goForward();
		},
	},
	{
		id: 'control-go-to-end',
		type: 'button',
		position: 'center',
		text: 'End',
		hint: 'Go to the end of the text',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goToEnd();
		},
	},
];

export default definePlugin('essentials', (reader) => {
	if (typeof document === 'undefined') {
		consola.error('The plugin "essentials" requires the document to be available.');
		return;
	}

	for (const setting of DEFAULT_SETTINGS) {
		reader.settings.addField(setting);
	}

	for (const control of DEFAULT_CONTROLS) {
		reader.api.controls?.addControl(control);
	}
});
