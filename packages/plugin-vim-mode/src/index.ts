import { type KeyboardShortcut, type Reader, definePlugin } from 'librereader';

const VIM_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: Reader) => reader.togglePlay(),
	},
	{
		key: 'h',
		name: 'Previous',
		runFn: (reader: Reader) => reader.prev(),
	},
	{
		key: 'l',
		name: 'Next',
		runFn: (reader: Reader) => reader.next(),
	},
	{
		key: 'r',
		name: 'Toggle Repeat',
		runFn: (reader: Reader) => reader.toggleRepeat(),
	},
	{
		key: '0',
		name: 'Go to start',
		runFn: (reader: Reader) => reader.goToStart(),
	},
	{
		key: 'G',
		name: 'Go to end',
		runFn: (reader: Reader) => reader.goToEnd(),
	},
];

export default definePlugin((reader) => {
	if (!reader.providers.shortcuts) {
		throw new Error('The plugin @librereader/plugin-vim-mode requires the provider shortcuts to be enabled.');
	}

	for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
		reader.providers.shortcuts.addKeyboardShortcut(shortcut, { overwrite: true });
	}
});
