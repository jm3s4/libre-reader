import hotkeys from 'hotkeys-js';
import type { Reader } from 'lectora';
import { hasWindow } from 'std-env';

const shortcuts = () => ({
	play: {
		key: 'space',
		runFn: (reader: Reader) => reader.togglePlay(),
	},
	prev: {
		key: 'left',
		runFn: (reader: Reader) => reader.prev(),
	},
	next: {
		key: 'right',
		runFn: (reader: Reader) => reader.next(),
	},
	repeat: {
		key: 'r',
		runFn: (reader: Reader) => reader.toggleRepeat(),
	},
	goToStart: {
		key: 'home',
		runFn: (reader: Reader) => reader.goToStart(),
	},
	goToEnd: {
		key: 'end',
		runFn: (reader: Reader) => reader.goToEnd(),
	},
});

export function setupKeyboardShortcuts(reader: Reader) {
	if (!hasWindow) {
		return;
	}

	const entries = Object.entries(shortcuts());

	for (const [_, { key, runFn }] of entries) {
		hotkeys(key, (event) => {
			event.preventDefault();
			runFn(reader);
		});
	}
}

export function teardownKeyboardShortcuts() {
	if (!hasWindow) {
		return;
	}

	const entries = Object.entries(shortcuts());

	for (const [_, { key }] of entries) {
		hotkeys.unbind(key);
	}
}
