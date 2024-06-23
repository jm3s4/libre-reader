import type { LibreReaderNode } from './node';

/**
 * Defines the complete state of a `LibreReaderContext`.
 */
export type LibreReaderContextState = {
	nodesList: Map<number, LibreReaderNode>;
	checkpoint: number;
	isFinished: boolean;
	isPlaying: boolean;
	isRepeating: boolean;
	hasLoadedFirstNodes: boolean;
	hasLoadedAllNodes: boolean;
};

/**
 * Default values for the `LibreReaderContextState`.
 */
const defaultState = (): LibreReaderContextState => ({
	nodesList: new Map<number, LibreReaderNode>(),
	checkpoint: 0,
	isFinished: true,
	isPlaying: false,
	isRepeating: false,
	hasLoadedFirstNodes: false,
	hasLoadedAllNodes: false,
});

/**
 * The central global context object that stores the state, nodes, and configuration for a LibreReader instance.
 * It manages the reading progress, and provides access to the reader's providers that can be used to modify the reader's behavior.
 */
export class LibreReaderContext {
	#state: LibreReaderContextState = defaultState();

	/**
	 * Returns a read-only snapshot of the current context state.
	 */
	get state(): Readonly<LibreReaderContextState> {
		return this.#state;
	}

	/**
	 * Updates the context state based on the provided updater function.
	 * @param updater A function that receives the current state and returns the new state.
	 */
	update(updater: (state: LibreReaderContextState) => LibreReaderContextState) {
		this.#state = updater(this.#state);
	}

	/** Resets the context to its initial state. */
	reset() {
		this.#state = defaultState();
	}
}
