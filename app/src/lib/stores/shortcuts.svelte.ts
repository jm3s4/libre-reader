import consola from 'consola';
import { defu } from 'defu';
import hotkeys from 'hotkeys-js';
import type { KeyboardShortcut, LibreReader, ShortcutsProvider, ShortcutsProviderOptions } from 'librereader';

const defaults = (): ShortcutsProviderOptions => ({
	mouse: {
		isScrollGesturesEnabled: true,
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

export class ShortcutsProviderStore implements ShortcutsProvider {
	#reader: LibreReader;
	#options = $state<ShortcutsProviderOptions>(defaults());
	#keyboardShortcuts = $state<Map<string, KeyboardShortcut>>(new Map());

	get options() {
		return this.#options;
	}

	get keyboardShortcuts() {
		return Array.from(this.#keyboardShortcuts.values());
	}

	constructor(reader: LibreReader, options?: Partial<ShortcutsProviderOptions>) {
		this.#reader = reader;
		this.#options = defu(options ?? {}, this.#options);
	}

	updateOptions(options: Partial<ShortcutsProviderOptions>) {
		this.#options = defu(options ?? {}, this.#options);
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
		this.#unbindKeyboardShortcut(key);
	}

	invertScroll() {
		this.#options.mouse.isScrollInverted = !this.#options.mouse.isScrollInverted;
	}

	#bindKeyboardShortcut(shortcut: KeyboardShortcut) {
		const normalizedKey = normalizeKey(shortcut.key);

		hotkeys(normalizedKey, (event) => {
			event.preventDefault();
			event.stopPropagation();
			shortcut.runFn(this.#reader);
		});

		this.#keyboardShortcuts.set(normalizedKey, shortcut);
		this.#refreshMap();
	}

	#unbindKeyboardShortcut(key: string) {
		const normalizedKey = normalizeKey(key);

		hotkeys.unbind(normalizedKey);

		this.#keyboardShortcuts.delete(normalizedKey);
		this.#refreshMap();
	}

	#refreshMap() {
		this.#keyboardShortcuts = new Map([...this.#keyboardShortcuts.entries()]);
	}
}

export function provideShortcuts(config?: Partial<ShortcutsProviderOptions>) {
	return (reader: LibreReader) => {
		reader.providers.shortcuts = new ShortcutsProviderStore(reader, config);
	};
}
