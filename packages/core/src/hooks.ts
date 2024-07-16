export interface ILibreReaderHooks {
	on(hookName: string, callback: Callback, options?: LibreReaderEventOnOptions): void;
	off(hookName: string, callback: Callback): void;
	emit(hookName: string, ...args: CallbackArg[]): void;
	dispose(): void;
}

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type CallbackArg = any;

type Callback = (...args: CallbackArg[]) => void;

type LibreReaderHooksListener = {
	callback: Callback;
	once: boolean;
};

export type LibreReaderEventOnOptions = {
	once?: boolean;
};

class LibreReaderHooksFactory implements ILibreReaderHooks {
	#hooks = new Map<string, LibreReaderHooksListener[]>();

	on(hookName: string, callback: Callback, options?: LibreReaderEventOnOptions) {
		if (!this.#hooks.has(hookName)) {
			this.#hooks.set(hookName, []);
		}

		this.#hooks.get(hookName)?.push({ callback, once: options?.once ?? false });
	}

	off(hookName: string, callback: Callback) {
		const listeners = this.#hooks.get(hookName);
		if (listeners) {
			this.#hooks.set(
				hookName,
				listeners.filter((listener) => listener.callback !== callback),
			);
		}
	}

	emit(hookName: string, ...args: CallbackArg[]) {
		const listeners = this.#hooks.get(hookName);

		if (listeners && listeners.length > 0) {
			for (const listener of listeners ?? []) {
				listener.callback(...args);

				if (listener.once) {
					this.off(hookName, listener.callback);
				}
			}
		}
	}

	dispose() {
		this.#hooks.clear();
	}
}

export function createHooksFactory() {
	return () => {
		return new LibreReaderHooksFactory();
	};
}
