// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type ListenerCallbackArg = any;

type ListenerCallback = (...args: ListenerCallbackArg[]) => void;

type LibreReaderEventListener = {
	callback: ListenerCallback;
	once: boolean;
};

export type LibreReaderEventOnOptions = {
	once?: boolean;
};

export class LibreReaderEvents {
	#events = new Map<string, LibreReaderEventListener[]>();

	on(eventName: string, listenerCallback: ListenerCallback, options: LibreReaderEventOnOptions = {}) {
		if (!this.#events.has(eventName)) {
			this.#events.set(eventName, []);
		}

		this.#events.get(eventName)?.push({
			callback: listenerCallback,
			once: options.once ?? false,
		});
	}

	off(eventName: string, listenerCallback: ListenerCallback) {
		const listeners = this.#events.get(eventName);
		if (listeners) {
			this.#events.set(
				eventName,
				listeners.filter((listener) => listener.callback !== listenerCallback),
			);
		}
	}

	emit(eventName: string, ...args: ListenerCallbackArg[]) {
		const listeners = this.#events.get(eventName);

		for (const listener of listeners ?? []) {
			listener.callback(...args);

			if (listener.once) {
				this.off(eventName, listener.callback);
			}
		}
	}

	dispose() {
		this.#events.clear();
	}
}
