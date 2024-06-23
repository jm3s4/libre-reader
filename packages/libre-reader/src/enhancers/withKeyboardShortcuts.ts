import hotkeys from 'hotkeys-js';
import type { LibreReaderEnhancer } from '../enhancer.ts';
import type { LibreReader } from '../index.ts';

export type Shortcut = {
	key: string;
	name: string;
	runFn: (reader: LibreReader) => void;
};

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

export class KeyboardShortcutsEnhancer {
	#reader: LibreReader;
	#shortcuts = new Map<string, Shortcut>();

	get shortcuts() {
		return Array.from(this.#shortcuts.values());
	}

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	addShortcut(shortcut: Shortcut, options?: { overwrite?: boolean }) {
		if (!shortcut.key) {
			console.warn('Cannot add a keyboard shortcut without a key.');
			return;
		}
		if (!shortcut.name) {
			console.warn('Cannot add a keyboard shortcut without a name.');
			return;
		}
		if (typeof shortcut.runFn !== 'function') {
			console.warn('Cannot add a keyboard shortcut without a valid function.');
			return;
		}

		const normalizedKey = normalizeKey(shortcut.key);

		if (this.isShortcutBound(shortcut.key)) {
			if (options?.overwrite) {
				this.removeShortcut(shortcut.key);
			} else {
				const { name } = this.#shortcuts.get(normalizedKey) ?? {};
				console.warn(
					`The keyboard shortcut "${shortcut.key}" is already bound to "${name}". The new shortcut for "${shortcut.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing shortcut.`,
				);
				return;
			}
		}

		hotkeys(normalizedKey, (event) => {
			event.preventDefault();
			event.stopPropagation();
			shortcut.runFn(this.#reader);
		});

		this.#shortcuts.set(normalizedKey, shortcut);
	}

	removeShortcut(key: string) {
		const normalizedKey = normalizeKey(key);
		hotkeys.unbind(normalizedKey);
		this.#shortcuts.delete(normalizedKey);
	}

	isShortcutBound(key: string) {
		return this.#shortcuts.has(normalizeKey(key));
	}
}

export const withKeyboardShortcuts = (): LibreReaderEnhancer => {
	return (reader) => {
		reader.api.keyboardShortcuts = new KeyboardShortcutsEnhancer(reader);
	};
};
