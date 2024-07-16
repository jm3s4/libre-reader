import hotkeys from 'hotkeys-js';
import type { ILibreReaderContext } from './context.ts';
import type { ILibreReaderHooks } from './hooks.ts';
import type { ILibreReaderNavigation } from './navigation.ts';

export interface ILibreReaderKeyBindings {
	getAll(): KeyBinding[];
	isBound(key: string): boolean;
	bind(binding: KeyBinding, options?: KeyBindBindOptions): void;
	unbind(id: string, options?: KeyBindUnbindOptions): void;
	clear(options?: KeyBindClearOptions): void;
}

export interface ILibreReaderKeyBindingsDependencies {
	hooks: ILibreReaderHooks;
	context: ILibreReaderContext;
	navigation: ILibreReaderNavigation;
}

export type KeyBinding = {
	id: string;
	key: string;
	name: string;
	command: (navigation: ILibreReaderNavigation) => void;
};

const normalizeKey = (key: string) =>
	key
		.toLowerCase()
		.split('+')
		.map((k) => k.trim())
		.sort()
		.join('+');

type KeyBindCommonOptions = { emit?: boolean };

type KeyBindBindOptions = KeyBindCommonOptions & {
	overwrite?: boolean;
};

type KeyBindUnbindOptions = KeyBindCommonOptions;

type KeyBindClearOptions = KeyBindCommonOptions;

class KeyBindingsFactory implements ILibreReaderKeyBindings {
	#dependencies: ILibreReaderKeyBindingsDependencies;
	#bindings = new Map<string, KeyBinding>();

	constructor(dependencies: ILibreReaderKeyBindingsDependencies) {
		this.#dependencies = dependencies;
	}

	getAll() {
		return Array.from(this.#bindings.values());
	}

	isBound(key: string) {
		return this.getAll().some((binding) => binding.key === normalizeKey(key));
	}

	bind(binding: KeyBinding, options?: KeyBindBindOptions) {
		const { emit = true, overwrite = false } = options ?? {};

		if (!binding.id) {
			console.error('Cannot bind a key binding without an ID.');
			return;
		}
		if (!binding.key) {
			console.error('Cannot bind a key binding without a key.');
			return;
		}
		if (!binding.name) {
			console.error('Cannot bind a key binding without a name.');
			return;
		}
		if (typeof binding.command !== 'function') {
			console.error('Cannot bind a key binding without a valid function.');
			return;
		}
		if (this.#bindings.has(binding.id)) {
			console.error(`Cannot bind a key binding that already exists - Id: "${binding.id}"`);
			return;
		}

		const normalizedKey = normalizeKey(binding.key);

		if (this.isBound(binding.key)) {
			if (overwrite) {
				this.unbind(binding.id);
			} else {
				const { name } = this.#bindings.get(binding.id) ?? {};
				console.warn(
					`The key "${binding.key}" is already bound to "${name}". The new binding for "${binding.name}" will be ignored by default. Use a different key or set the option "overwrite: true" to overwrite the existing binding.`,
				);
				return;
			}
		}

		hotkeys(normalizedKey, (event) => {
			if (!this.#dependencies.context.state.isFocused) {
				return;
			}

			event.preventDefault();
			event.stopPropagation();

			binding.command(this.#dependencies.navigation);
		});

		this.#bindings.set(binding.id, binding);

		if (emit) {
			this.#dependencies.hooks.emit('keybindings:bind', binding);
		}
	}

	unbind(id: string, options?: KeyBindUnbindOptions) {
		const { emit = true } = options ?? {};

		const binding = this.#bindings.get(id);
		if (!binding) {
			console.warn(`Cannot unbind a key binding that does not exist - Id: "${id}"`);
			return;
		}

		hotkeys.unbind(binding.key);

		this.#bindings.delete(binding.id);

		if (emit) {
			this.#dependencies.hooks.emit('keybindings:unbind', binding);
		}
	}

	clear(options?: KeyBindClearOptions) {
		const { emit = true } = options ?? {};

		for (const binding of this.#bindings.values()) {
			this.unbind(binding.id, { emit });
		}

		if (emit) {
			this.#dependencies.hooks.emit('keybindings:clear');
		}
	}
}

export function createKeyBindingsFactory(dependencies: ILibreReaderKeyBindingsDependencies) {
	return () => {
		return new KeyBindingsFactory(dependencies);
	};
}
