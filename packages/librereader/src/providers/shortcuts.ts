import consola from 'consola';
import deepmerge from 'deepmerge';
import hotkeys from 'hotkeys-js';
import type { LibreReader } from '../index.ts';

type KeyboardOptions = {
	isDefaultShortcutsEnabled?: boolean;
};

type MouseOptions = {
	isScrollGesturesEnabled?: boolean;
	isScrollInverted?: boolean;
};

export type ShortcutsProviderOptions = {
	keyboard: KeyboardOptions;
	mouse: MouseOptions;
};

export type KeyboardShortcut = {
	key: string;
	name: string;
	runFn: (reader: LibreReader) => void;
};

const defaults = (): ShortcutsProviderOptions => ({
	keyboard: {
		isDefaultShortcutsEnabled: true,
	},
	mouse: {
		isScrollGesturesEnabled: false,
		isScrollInverted: false,
	},
});

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: LibreReader) => reader.togglePlay(),
	},
	{
		key: 'left',
		name: 'Previous',
		runFn: (reader: LibreReader) => reader.goBack(),
	},
	{
		key: 'right',
		name: 'Next',
		runFn: (reader: LibreReader) => reader.goForward(),
	},
	{
		key: 'r',
		name: 'Toggle Repeat',
		runFn: (reader: LibreReader) => reader.toggleRepeat(),
	},
	{
		key: 'home',
		name: 'Go to start',
		runFn: (reader: LibreReader) => reader.goToStart(),
	},
	{
		key: 'end',
		name: 'Go to end',
		runFn: (reader: LibreReader) => reader.goToEnd(),
	},
];

export class ShortcutsProvider {
	#reader: LibreReader;
	#options: ShortcutsProviderOptions;
	#keyboardShortcuts: Map<string, KeyboardShortcut> = new Map();

	get options() {
		return this.#options;
	}

	get keyboardShortcuts() {
		return Array.from(this.#keyboardShortcuts.values());
	}

	constructor(reader: LibreReader, options?: Partial<ShortcutsProviderOptions>) {
		this.#reader = reader;
		this.#options = deepmerge(defaults(), options ?? {});

		if (typeof window !== 'undefined') {
			if (this.#options.keyboard.isDefaultShortcutsEnabled) {
				this.#autoloadKeyboard();
			}

			if (this.#options.mouse.isScrollGesturesEnabled) {
				this.#autoloadMouse();
			}
		}
	}

	isShortcutBound(key: string) {
		return this.#keyboardShortcuts.has(normalizeKey(key));
	}

	addKeyboardShortcut(shortcut: KeyboardShortcut, options?: { overwrite?: boolean }) {
		if (!shortcut.key) {
			consola.warn('Cannot add a keyboard shortcut without a key.');
			return;
		}
		if (!shortcut.name) {
			consola.warn('Cannot add a keyboard shortcut without a name.');
			return;
		}
		if (typeof shortcut.runFn !== 'function') {
			consola.warn('Cannot add a keyboard shortcut without a valid function.');
			return;
		}

		const normalizedKey = normalizeKey(shortcut.key);

		if (this.isShortcutBound(shortcut.key)) {
			if (options?.overwrite) {
				this.removeKeyboardShortcut(shortcut.key);
			} else {
				const { name } = this.#keyboardShortcuts.get(normalizedKey) ?? {};
				consola.warn(
					`The keyboard shortcut "${shortcut.key}" is already bound to "${name}". The new shortcut for "${shortcut.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing shortcut.`,
				);
				return;
			}
		}

		this.#bindKeyboardShortcut(shortcut);
	}

	removeKeyboardShortcut(key: string) {
		const normalizedKey = normalizeKey(key);
		this.#keyboardShortcuts.delete(normalizedKey);
		this.#unbindKeyboardShortcut(normalizedKey);
	}

	invertScroll() {
		this.#options.mouse.isScrollInverted = !this.#options.mouse.isScrollInverted;
	}

	#autoloadKeyboard() {
		for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
			this.#bindKeyboardShortcut(shortcut);
		}
	}

	#bindKeyboardShortcut(shortcut: KeyboardShortcut) {
		const normalizedKey = normalizeKey(shortcut.key);

		hotkeys(normalizedKey, (event) => {
			event.preventDefault();
			event.stopPropagation();
			shortcut.runFn(this.#reader);
		});

		this.#keyboardShortcuts.set(normalizedKey, shortcut);
	}

	#unbindKeyboardShortcut(key: string) {
		hotkeys.unbind(normalizeKey(key));
	}

	#autoloadMouse() {
		window.addEventListener('wheel', (event) => {
			const delta = Math.sign(event.deltaY);

			if (this.#options?.mouse.isScrollInverted) {
				delta > 0 ? this.#reader.goBack() : this.#reader.goForward();
			} else {
				delta > 0 ? this.#reader.goForward() : this.#reader.goBack();
			}
		});
	}
}

export function provideShortcuts(config?: Partial<ShortcutsProviderOptions>) {
	return (reader: LibreReader) => {
		reader.providers.shortcuts = new ShortcutsProvider(reader, config);
	};
}
