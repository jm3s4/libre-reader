import consola from 'consola';
import { defu } from 'defu';
import hotkeys from 'hotkeys-js';
import type { LibreReader, ProviderShortcuts, ProviderShortcutsOptions, Shortcut } from 'librereader';

const defaults = (): ProviderShortcutsOptions => ({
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

export class ProviderShortcutsStore implements ProviderShortcuts {
	#reader: LibreReader;
	#options = $state<ProviderShortcutsOptions>(defaults());
	#shortcuts = $state<Map<string, Shortcut>>(new Map());

	get options() {
		return this.#options;
	}

	get shortcuts() {
		return Array.from(this.#shortcuts.values());
	}

	constructor(reader: LibreReader, options?: Partial<ProviderShortcutsOptions>) {
		this.#reader = reader;
		this.#options = defu(options ?? {}, this.#options);
	}

	updateOptions(options: Partial<ProviderShortcutsOptions>) {
		this.#options = defu(options ?? {}, this.#options);
	}

	isShortcutBound(key: string) {
		return this.#shortcuts.has(normalizeKey(key));
	}

	addShortcut(shortcut: Shortcut, options?: { overwrite?: boolean }) {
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
				this.removeShortcut(shortcut.key);
			} else {
				const { name } = this.#shortcuts.get(normalizedKey) ?? {};
				consola.warn(
					`The keyboard shortcut "${shortcut.key}" is already bound to "${name}". The new shortcut for "${shortcut.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing shortcut.`,
				);
				return;
			}
		}

		this.#bindShortcut(shortcut);
	}

	removeShortcut(key: string) {
		this.#unbindShortcut(key);
	}

	invertScroll() {
		this.#options.mouse.isScrollInverted = !this.#options.mouse.isScrollInverted;
	}

	#bindShortcut(shortcut: Shortcut) {
		const normalizedKey = normalizeKey(shortcut.key);

		hotkeys(normalizedKey, (event) => {
			event.preventDefault();
			event.stopPropagation();
			shortcut.runFn(this.#reader);
		});

		this.#shortcuts.set(normalizedKey, shortcut);
		this.#refreshMap();
	}

	#unbindShortcut(key: string) {
		const normalizedKey = normalizeKey(key);

		hotkeys.unbind(normalizedKey);

		this.#shortcuts.delete(normalizedKey);
		this.#refreshMap();
	}

	#refreshMap() {
		this.#shortcuts = new Map([...this.#shortcuts.entries()]);
	}
}

export function provideShortcuts(config?: Partial<ProviderShortcutsOptions>) {
	return (reader: LibreReader) => {
		reader.providers.shortcuts = new ProviderShortcutsStore(reader, config);
	};
}
