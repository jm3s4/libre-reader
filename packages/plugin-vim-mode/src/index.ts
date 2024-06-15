import consola from 'consola';
import { type KeyboardShortcut, type LibreReader, definePlugin } from 'librereader';

const VIM_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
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
	const provider = reader.providers.shortcuts;
	if (!provider) {
		consola.error('The plugin "vim-mode" requires the provider "shortcuts" to be registered.');
		return;
	}

	for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
		provider.addKeyboardShortcut(shortcut, { overwrite: true });
	}

	return () => {
		for (const shortcut of VIM_KEYBOARD_SHORTCUTS) {
			provider.removeKeyboardShortcut(shortcut.key);
		}
	};
});
