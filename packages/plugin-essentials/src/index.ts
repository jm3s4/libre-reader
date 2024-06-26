import {
	type Control,
	DEFAULT_WPC,
	DEFAULT_WPM,
	type KeyboardShortcut,
	type LibreReader,
	type Parameter,
	WPC_ID,
	WPM_ID,
	definePlugin,
} from '@libre-reader/core';
import consola from 'consola';

const DEFAULT_PARAMETERS: Parameter[] = [
	{
		id: WPM_ID,
		type: 'slider',
		label: 'WPM',
		htmlLabelHint:
			'This slider lets you set your desired reading speed, ranging from a leisurely 25 words to an accelerated 1500 words per minute. Find the pace that suits you best for an enjoyable reading experience.',
		min: 25,
		max: 1500,
		step: 25,
		value: [DEFAULT_WPM],
	},
	{
		id: WPC_ID,
		type: 'slider',
		label: 'WPC',
		htmlLabelHint:
			'With this slider, you control the chunk of words you see at once during each reading cycle. Set it from a focused single word to a broader view of up to five words.',
		min: 1,
		max: 5,
		step: 1,
		value: [DEFAULT_WPC],
	},
];

const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => {
			if (reader.ctx.state.isPlaying) {
				reader.pause();
			} else {
				reader.play();
			}
		},
	},
	{
		key: 'left',
		name: 'Previous',
		runFn: (reader: LibreReader) => {
			reader.pause();
			reader.goBack();
		},
	},
	{
		key: 'right',
		name: 'Next',
		runFn: (reader: LibreReader) => {
			reader.pause();
			reader.goNext();
		},
	},
	{
		key: 'home',
		name: 'Go to start',
		runFn: (reader: LibreReader) => {
			reader.pause();
			reader.goToStart();
		},
	},
	{
		key: 'end',
		name: 'Go to end',
		runFn: (reader: LibreReader) => {
			reader.pause();
			reader.goToEnd();
		},
	},
];

const DEFAULT_CONTROLS: Control[] = [
	// left

	// center
	{
		id: 'control-go-to-start',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'Start',
		tooltip: 'Go to the start of the text',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goToStart();
		},
	},
	{
		id: 'control-go-back',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-back',
		tooltip: 'Go to the previous word',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goBack();
		},
	},
	{
		if: (reader: LibreReader) => reader.ctx.state.isPlaying,
		id: 'control-pause',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:pause',
		tooltip: 'Pause',
		onClick: (_, reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.ctx.state.isPlaying,
		id: 'control-play',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:play',
		tooltip: 'Play',
		onClick: (_, reader: LibreReader) => reader.play(),
	},
	{
		id: 'control-go-forward',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		icon: 'carbon:skip-forward',
		tooltip: 'Go to the next word',
		onClick: (_, reader: LibreReader) => {
			reader.pause();
			reader.goNext();
		},
	},
	{
		id: 'control-go-to-end',
		type: 'button',
		variant: 'ghost',
		position: 'center',
		text: 'End',
		tooltip: 'Go to the end of the text',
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

	for (const parameter of DEFAULT_PARAMETERS) {
		reader.api.parameters?.addParameter(parameter);
	}

	for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
		reader.api.keyboardShortcuts?.bindShortcut(shortcut);
	}

	for (const control of DEFAULT_CONTROLS) {
		reader.api.controls?.addControl(control);
	}
});
