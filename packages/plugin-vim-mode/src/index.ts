import { type LibreReader, type Shortcut, definePlugin } from 'libre-reader';

const VIM_KEYBOARD_SHORTCUTS: Shortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => reader.togglePlay(),
	},
	{
		key: 'h',
		name: 'Previous',
		runFn: (reader: LibreReader) => reader.goBack(),
	},
	{
		key: 'l',
		name: 'Next',
		runFn: (reader: LibreReader) => reader.goForward(),
	},
	{
		key: 'r',
		name: 'Toggle Repeat',
		runFn: (reader: LibreReader) => reader.toggleRepeat(),
	},
	{
		key: '0',
		name: 'Go to start',
		runFn: (reader: LibreReader) => reader.goToStart(),
	},
	{
		key: 'G',
		name: 'Go to end',
		runFn: (reader: LibreReader) => reader.goToEnd(),
	},
];

export default definePlugin('vim-mode', (reader) => {
	for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
		reader.providers.shortcuts.addShortcut(shortcut, { overwrite: true });
	}

	return () => {
		for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
			reader.providers.shortcuts.removeShortcut(shortcut.key);
		}
	};
});
