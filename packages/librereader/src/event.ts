import type { ILibreReader } from './reader.ts';

// biome-ignore lint/suspicious/noExplicitAny: <explanation>
type ListenerCallbackArg = any;

type ListenerCallback = (...args: ListenerCallbackArg[]) => void;

export class LibreReaderEventManager {
	#reader: ILibreReader;
	#events = new Map<string, ListenerCallback[]>();

	constructor(reader: ILibreReader) {
		this.#reader = reader;
	}

	on(eventName: string, listenerCallback: ListenerCallback) {
		if (!this.#events.has(eventName)) {
			this.#events.set(eventName, []);
		}

		this.#events.get(eventName)?.push(listenerCallback);
	}

	off(eventName: string, listenerCallback: ListenerCallback) {
		const listeners = this.#events.get(eventName);
		if (listeners) {
			this.#events.set(
				eventName,
				listeners.filter((listener) => listener !== listenerCallback),
			);
		}
	}

	emit(eventName: string, ...args: ListenerCallbackArg[]) {
		const listeners = this.#events.get(eventName);

		for (const listener of listeners ?? []) {
			listener(...args);
		}
	}
}
