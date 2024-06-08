import consola from 'consola';
import deepmerge from 'deepmerge';
import hotkeys from 'hotkeys-js';
import { hasWindow } from 'std-env';
import type { Reader } from '../reader.ts';

type KeyboardShortcut = {
	key: string;
	name: string;
	runFn: (reader: Reader) => void;
};

type MouseOptions = {
	isScrollInverted: boolean;
};

export type ShortcutsRegistryOptions = {
	mouse: MouseOptions;
};

const DEFAULT_KEYBOARD_SHORTCUTS: KeyboardShortcut[] = [
	{
		key: 'space',
		name: 'Toggle Play',
		runFn: (reader: Reader) => reader.togglePlay(),
	},
	{
		key: 'left',
		name: 'Previous',
		runFn: (reader: Reader) => reader.prev(),
	},
	{
		key: 'right',
		name: 'Next',
		runFn: (reader: Reader) => reader.next(),
	},
	{
		key: 'r',
		name: 'Toggle Repeat',
		runFn: (reader: Reader) => reader.toggleRepeat(),
	},
	{
		key: 'home',
		name: 'Go to start',
		runFn: (reader: Reader) => reader.goToStart(),
	},
	{
		key: 'end',
		name: 'Go to end',
		runFn: (reader: Reader) => reader.goToEnd(),
	},
];

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

const defaults = (): ShortcutsRegistryOptions => ({
	mouse: {
		isScrollInverted: false,
	},
});

export class ShortcutsRegistry {
	#reader: Reader;
	#options: ShortcutsRegistryOptions;
	#keyboardShortcuts: Map<string, KeyboardShortcut> = new Map();

	get options() {
		return this.#options;
	}

	get keyboardShortcuts() {
		return Array.from(this.#keyboardShortcuts.values());
	}

	constructor(reader: Reader, options?: Partial<ShortcutsRegistryOptions>) {
		this.#reader = reader;
		this.#options = deepmerge(defaults(), options ?? {});
		this.#keyboardShortcuts = new Map();

		for (const shortcut of DEFAULT_KEYBOARD_SHORTCUTS) {
			this.addKeyboardShortcut(shortcut);
		}

		this.#autoload();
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

		this.#keyboardShortcuts.set(normalizedKey, shortcut);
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

	#autoload() {
		if (!hasWindow) {
			return;
		}

		this.#autoloadKeyboard();
		this.#autoloadMouse();
	}

	#autoloadKeyboard() {
		for (const shortcut of this.#keyboardShortcuts.values()) {
			this.#bindKeyboardShortcut(shortcut);
		}
	}

	#bindKeyboardShortcut(shortcut: KeyboardShortcut) {
		hotkeys(normalizeKey(shortcut.key), (event) => {
			event.preventDefault();
			shortcut.runFn(this.#reader);
		});
	}

	#unbindKeyboardShortcut(key: string) {
		hotkeys.unbind(normalizeKey(key));
	}

	#autoloadMouse() {
		window.addEventListener('wheel', (event) => {
			const delta = Math.sign(event.deltaY);

			if (this.#options?.mouse.isScrollInverted) {
				delta > 0 ? this.#reader.prev() : this.#reader.next();
			} else {
				delta > 0 ? this.#reader.next() : this.#reader.prev();
			}
		});
	}
}

export function withShortcuts(config?: Partial<ShortcutsRegistryOptions>) {
	return (reader: Reader) => {
		reader.registry.shortcuts = new ShortcutsRegistry(reader, config);
	};
}
