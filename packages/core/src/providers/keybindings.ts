import hotkeys from 'hotkeys-js';
import type { LibreReader } from '../reader.ts';

export type KeyBinding = {
	id: string;
	key: string;
	name: string;
	command: (reader: LibreReader) => void;
};

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

type KeyBindCommonOptions = { emit?: boolean };

export type KeyBindAddOptions = KeyBindCommonOptions & {
	overwrite?: boolean;
};

export type KeyBindRemoveOptions = KeyBindCommonOptions;

export type KeyBindClearOptions = KeyBindCommonOptions;

export class KeyBindingsProvider {
	#reader: LibreReader;
	#bindings = new Map<string, KeyBinding>();

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	getBindings() {
		return Array.from(this.#bindings.values());
	}

	isKeyBound(key: string) {
		return this.getBindings().some((binding) => binding.key === normalizeKey(key));
	}

	add(binding: KeyBinding, { emit = true, overwrite = false }: KeyBindAddOptions = {}) {
		if (!binding.id) {
			console.error('Cannot add a key binding without an ID.');
			return;
		}
		if (!binding.key) {
			console.error('Cannot add a key binding without a key.');
			return;
		}
		if (!binding.name) {
			console.error('Cannot add a key binding without a name.');
			return;
		}
		if (typeof binding.command !== 'function') {
			console.error('Cannot add a key binding without a valid function.');
			return;
		}
		if (this.#bindings.has(binding.id)) {
			console.error(`Cannot add a key binding that already exists - Id: "${binding.id}"`);
			return;
		}

		const normalizedKey = normalizeKey(binding.key);

		if (this.isKeyBound(binding.key)) {
			if (overwrite) {
				this.remove(binding.id);
			} else {
				const { name } = this.#bindings.get(binding.id) ?? {};
				console.warn(
					`The key "${binding.key}" is already bound to "${name}". The new binding for "${binding.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing binding.`,
				);
				return;
			}
		}

		hotkeys(normalizedKey, (event) => {
			if (!this.#reader.context.snapshot.isFocused) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();

			binding.command(this.#reader);
		});

		this.#bindings.set(binding.id, binding);

		if (emit) {
			this.#reader.emit('provider:keybindings:bind', binding);
		}
	}

	remove(id: string, { emit = true }: KeyBindRemoveOptions = {}) {
		const binding = this.#bindings.get(id);
		if (!binding) {
			console.warn(`Cannot remove a key binding that does not exist - Id: "${id}"`);
			return;
		}

		hotkeys.unbind(binding.key);

		this.#bindings.delete(binding.id);

		if (emit) {
			this.#reader.emit('provider:keybindings:unbind', binding);
		}
	}

	clear({ emit = true }: KeyBindClearOptions = {}) {
		for (const binding of this.#bindings.values()) {
			this.remove(binding.id, { emit });
		}

		if (emit) {
			this.#reader.emit('provider:keybindings:clear');
		}
	}
}
