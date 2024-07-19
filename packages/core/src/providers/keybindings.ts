import hotkeys from 'hotkeys-js';
import { getContext } from '../context-manager.ts';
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

type CommonOptions = { emit?: boolean };

type BindOptions = CommonOptions;

type UnbindOptions = CommonOptions;

type ClearOptions = CommonOptions;

export class LibreReaderKeyBindingsProvider {
	#reader: LibreReader;
	#bindings = new Map<string, KeyBinding>();

	constructor() {
		this.#reader = getContext('reader');
	}

	getAll() {
		return Array.from(this.#bindings.values());
	}

	isBound(key: string) {
		return this.getAll().some((binding) => binding.key === normalizeKey(key));
	}

	bind(binding: KeyBinding, options?: BindOptions) {
		const { emit = true } = options ?? {};

		if (!binding.id) {
			throw new Error('Cannot bind a key without an ID.');
		}
		if (!binding.key.trim()) {
			throw new Error('Cannot bind a key without a key.');
		}
		if (!binding.name.trim()) {
			throw new Error('Cannot bind a key without a name.');
		}
		if (typeof binding.command !== 'function') {
			throw new Error('Cannot bind a key without a command.');
		}
		if (this.#bindings.has(binding.id)) {
			throw new Error(`Cannot bind two keys with the same ID - ${binding.id}`);
		}

		const normalizedKey = normalizeKey(binding.key);

		if (this.isBound(binding.key)) {
			const { name } = this.#bindings.get(binding.id) ?? {};
			console.warn(
				`The key "${binding.key}" is already bound to "${name}". The new binding for "${binding.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing binding.`,
			);
			return;
		}

		hotkeys(normalizedKey, (event) => {
			if (!this.#reader.context.state.isFocused) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();

			binding.command(this.#reader);
		});

		this.#bindings.set(binding.id, binding);

		if (emit) {
			this.#reader.events.emit('keybindings:bind', binding);
		}
	}

	unbind(id: string, options?: UnbindOptions) {
		const { emit = true } = options ?? {};

		const binding = this.#bindings.get(id);
		if (!binding) {
			console.warn(`Cannot unbind a key binding that does not exist - Id: "${id}"`);
			return;
		}

		hotkeys.unbind(binding.key);

		this.#bindings.delete(binding.id);

		if (emit) {
			this.#reader.events.emit('keybindings:unbind', binding);
		}
	}

	clear(options?: ClearOptions) {
		const { emit = true } = options ?? {};

		for (const binding of this.#bindings.values()) {
			this.unbind(binding.id, { emit });
		}

		if (emit) {
			this.#reader.events.emit('keybindings:clear');
		}
	}
}
