import { signal } from '@preact/signals-core';
import consola from 'consola';
import deepmerge from 'deepmerge';
import hotkeys from 'hotkeys-js';
import type { LibreReader } from '../index.ts';

type MouseOptions = {
	isScrollGesturesEnabled?: boolean;
	isScrollInverted?: boolean;
};

export type ShortcutsProviderOptions = {
	mouse: MouseOptions;
};

export type KeyboardShortcut = {
	key: string;
	name: string;
	runFn: (reader: LibreReader) => void;
};

const defaults = (): ShortcutsProviderOptions => ({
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

export class ShortcutsProvider {
	#reader: LibreReader;
	#options = signal<ShortcutsProviderOptions>(defaults());
	#keyboardShortcuts = signal<Map<string, KeyboardShortcut>>(new Map());

	get options() {
		return this.#options.value;
	}

	get keyboardShortcuts() {
		return Array.from(this.#keyboardShortcuts.value.values());
	}

	constructor(reader: LibreReader, options?: Partial<ShortcutsProviderOptions>) {
		this.#reader = reader;
		this.#options.value = deepmerge(this.#options.value, options ?? {});
	}

	updateOptions(options: Partial<ShortcutsProviderOptions>) {
		this.#options.value = deepmerge(this.#options.value, options);
	}

	isShortcutBound(key: string) {
		return this.#keyboardShortcuts.value.has(normalizeKey(key));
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
				const { name } = this.#keyboardShortcuts.value.get(normalizedKey) ?? {};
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
		this.#options.value.mouse.isScrollInverted = !this.#options.value.mouse.isScrollInverted;
	}

	#bindKeyboardShortcut(shortcut: KeyboardShortcut) {
		const normalizedKey = normalizeKey(shortcut.key);

		hotkeys(normalizedKey, (event) => {
			event.preventDefault();
			event.stopPropagation();
			shortcut.runFn(this.#reader);
		});

		this.#keyboardShortcuts.value.set(normalizedKey, shortcut);
		this.#refreshMap();
	}

	#unbindKeyboardShortcut(key: string) {
		const normalizedKey = normalizeKey(key);

		hotkeys.unbind(normalizedKey);

		this.#keyboardShortcuts.value.delete(normalizedKey);
		this.#refreshMap();
	}

	#refreshMap() {
		this.#keyboardShortcuts.value = new Map([...this.#keyboardShortcuts.value.entries()]);
	}
}

export function provideShortcuts(config?: Partial<ShortcutsProviderOptions>) {
	return (reader: LibreReader) => {
		reader.providers.shortcuts = new ShortcutsProvider(reader, config);
	};
}
