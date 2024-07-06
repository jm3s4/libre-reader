import { type KeyboardShortcut, type LibreReader, definePlugin } from '@libre-reader/core';

const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => {
			if (reader.ctx.snapshot.isPlaying) {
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
		key: 'home,0',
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

export default definePlugin('keyboard-shortcuts', (reader) => {
	for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
		reader.api.keyboardShortcuts?.bindShortcut(shortcut);
	}
});
