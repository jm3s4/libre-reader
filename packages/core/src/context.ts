import type { LibreReaderNode } from './node';

/**
 * Defines the complete state of a `LibreReaderContext`.
 */
export type LibreReaderContextState = {
	checkpoint: number;
	isFinished: boolean;
	isPlaying: boolean;
	hasLoadedFirstNodes: boolean;
	hasLoadedAllNodes: boolean;
};

/**
 * Default values for the `LibreReaderContextState`.
 */
const defaultState = (): LibreReaderContextState => ({
	checkpoint: 0,
	isFinished: true,
	isPlaying: false,
	hasLoadedFirstNodes: false,
	hasLoadedAllNodes: false,
});

export type LibreReaderContextSubscriber = (state: LibreReaderContextState) => void;

/**
 * The central global context object that stores the state, nodes, and configuration for a LibreReader instance.
 * It manages the reading progress, and provides access to the reader's providers that can be used to modify the reader's behavior.
 */
export class LibreReaderContext {
	#state: LibreReaderContextState = defaultState();
	#nodesList = new Map<number, LibreReaderNode>();
	#subscribers = new Set<LibreReaderContextSubscriber>();

	/**
	 * Returns a read-only snapshot of the current context state.
	 */
	get snapshot(): Readonly<LibreReaderContextState> {
		return Object.freeze(this.#state);
	}

	/**
	 * Returns a read-only snapshot of the current nodes list.
	 */
	get nodesList(): Readonly<Map<number, LibreReaderNode>> {
		return this.#nodesList;
	}

	/**
	 * Subscribes to the context state changes.
	 * @param subscriber A function that will be called whenever the context state changes.
	 * @returns A cleanup function that can be used to unsubscribe.
	 */
	subscribe(subscriber: LibreReaderContextSubscriber) {
		this.#subscribers.add(subscriber);
		subscriber(this.#state);
		return () => {
			this.#subscribers.delete(subscriber);
		};
	}

	/**
	 * Updates the context state based on the provided updater function.
	 * @param updater A function that receives the current state and returns the new state.
	 */
	update(updater: (state: LibreReaderContextState) => LibreReaderContextState) {
		const newPartialState = updater(this.#state);
		const newState = { ...this.#state, ...newPartialState };

		if (newState.checkpoint !== this.#state.checkpoint) {
			newState.isFinished = newState.checkpoint === this.#nodesList.size - 1;
		}

		if (JSON.stringify(this.#state) !== JSON.stringify(newState)) {
			this.#state = newState;
			this.#notifySubscribers();
		}
	}

	/** Resets the context to its initial state. */
	reset() {
		this.#state = defaultState();
		this.#notifySubscribers();
	}

	/**
	 * Resets the context to its initial state and clears the nodes list and subscribers.
	 */
	dispose() {
		this.#state = defaultState();
		this.#nodesList.clear();
		this.#subscribers.clear();
	}

	/**
	 * Notifies all subscribers of the context state changes.
	 */
	#notifySubscribers() {
		for (const notifySubscriber of this.#subscribers) {
			notifySubscriber(this.#state);
		}
	}
}
