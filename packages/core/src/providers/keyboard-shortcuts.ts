import hotkeys from 'hotkeys-js';
import type { LibreReader } from '../index.ts';
import type { LibreReaderProvider } from '../provider.ts';

export type KeyboardShortcut = {
	key: string;
	name: string;
	cmd: (reader: LibreReader) => void;
};

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

export class KeyboardShortcutsProvider {
	#reader: LibreReader;
	#keyboardShortcuts = new Map<string, KeyboardShortcut>();

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	isShortcutBound(key: string) {
		return this.#keyboardShortcuts.has(normalizeKey(key));
	}

	getShortcuts() {
		return Array.from(this.#keyboardShortcuts.values());
	}

	bindShortcut(shortcut: KeyboardShortcut, options?: { overwrite?: boolean }) {
		if (!shortcut.key) {
			console.warn('Cannot add a keyboard shortcut without a key.');
			return;
		}
		if (!shortcut.name) {
			console.warn('Cannot add a keyboard shortcut without a name.');
			return;
		}
		if (typeof shortcut.cmd !== 'function') {
			console.warn('Cannot add a keyboard shortcut without a valid function.');
			return;
		}

		const normalizedKey = normalizeKey(shortcut.key);

		if (this.isShortcutBound(shortcut.key)) {
			if (options?.overwrite) {
				this.unbindShortcut(shortcut.key);
			} else {
				const { name } = this.#keyboardShortcuts.get(normalizedKey) ?? {};
				console.warn(
					`The keyboard shortcut "${shortcut.key}" is already bound to "${name}". The new shortcut for "${shortcut.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing shortcut.`,
				);
				return;
			}
		}

		hotkeys(normalizedKey, (event) => {
			if (!this.#reader.ctx.snapshot.isFocused) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();
			shortcut.cmd(this.#reader);
		});

		this.#keyboardShortcuts.set(normalizedKey, shortcut);
	}

	unbindShortcut(key: string) {
		const normalizedKey = normalizeKey(key);
		hotkeys.unbind(normalizedKey);
		this.#keyboardShortcuts.delete(normalizedKey);
	}

	clearShortcuts() {
		for (const shortcut of this.#keyboardShortcuts.values()) {
			this.unbindShortcut(shortcut.key);
		}
	}
}

export const provideKeyboardShortcuts = (): LibreReaderProvider => {
	return (reader) => {
		reader.api.keyboardShortcuts = new KeyboardShortcutsProvider(reader);
	};
};
