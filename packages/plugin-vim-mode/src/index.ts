import type { LibreReader } from 'librereader';
import { definePlugin } from 'librereader/plugins';
import type { KeyboardShortcut } from 'librereader/providers';

const VIM_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => reader.togglePlay(),
	},
	{
		key: 'h',
		name: 'Previous',
		runFn: (reader: LibreReader) => reader.prev(),
	},
	{
		key: 'l',
		name: 'Next',
		runFn: (reader: LibreReader) => reader.next(),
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

export default definePlugin((reader) => {
	if (!reader.providers.shortcuts) {
		throw new Error('The plugin @librereader/plugin-vim-mode requires the provider shortcuts to be enabled.');
	}

	for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
		reader.providers.shortcuts.addKeyboardShortcut(shortcut, { overwrite: true });
	}
});
