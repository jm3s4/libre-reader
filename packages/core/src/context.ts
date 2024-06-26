import type { LibreReader } from '.';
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

/**
 * The central global context object that stores the state, nodes, and configuration for a LibreReader instance.
 * It manages the reading progress, and provides access to the reader's providers that can be used to modify the reader's behavior.
 */
export class LibreReaderContext {
	#reader: LibreReader;
	#state: LibreReaderContextState = defaultState();
	#nodesList = new Map<number, LibreReaderNode>();

	/**
	 * Returns a read-only snapshot of the current context state.
	 */
	get state(): Readonly<LibreReaderContextState> {
		return this.#state;
	}

	/**
	 * Returns a read-only snapshot of the current nodes list.
	 */
	get nodesList(): Readonly<Map<number, LibreReaderNode>> {
		return this.#nodesList;
	}

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	/**
	 * Updates the context state based on the provided updater function.
	 * @param updater A function that receives the current state and returns the new state.
	 */
	update(updater: (state: LibreReaderContextState) => LibreReaderContextState) {
		const newPartialState = updater(this.#state);
		const newState = { ...this.#state, ...newPartialState };

		if (JSON.stringify(this.#state) !== JSON.stringify(newState)) {
			this.#state = newState;
			this.#reader.eventManager.emit('context:update', newState);
		}
	}

	/** Resets the context to its initial state. */
	reset() {
		this.#state = defaultState();
	}
}
