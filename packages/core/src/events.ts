// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type CallbackArg = any;

type Callback = (...args: CallbackArg[]) => void;

type LibreReaderEventsListener = {
	callback: Callback;
	once: boolean;
};

export type LibreReaderEventOnOptions = {
	once?: boolean;
};

export interface ILibreReaderEvents {
	on(eventName: string, callback: Callback, options?: LibreReaderEventOnOptions): void;
	off(eventName: string, callback: Callback): void;
	emit(eventName: string, ...args: CallbackArg[]): void;
	dispose(): void;
}

export class LibreReaderEvents implements ILibreReaderEvents {
	#events = new Map<string, LibreReaderEventsListener[]>();

	on(eventName: string, callback: Callback, options?: LibreReaderEventOnOptions) {
		if (!this.#events.has(eventName)) {
			this.#events.set(eventName, []);
		}

		this.#events.get(eventName)?.push({ callback, once: options?.once ?? false });
	}

	off(eventName: string, callback: Callback) {
		const listeners = this.#events.get(eventName);
		if (listeners) {
			this.#events.set(
				eventName,
				listeners.filter((listener) => listener.callback !== callback),
			);
		}
	}

	emit(eventName: string, ...args: CallbackArg[]) {
		const listeners = this.#events.get(eventName);

		if (listeners && listeners.length > 0) {
			for (const listener of listeners ?? []) {
				listener.callback(...args);

				if (listener.once) {
					this.off(eventName, listener.callback);
				}
			}
		}
	}

	dispose() {
		this.#events.clear();
	}
}
