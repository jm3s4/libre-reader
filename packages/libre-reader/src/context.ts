import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants';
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
	 * Gets the current words per minute (WPM) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPM`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpm() {
		const parameter = this.providers.parameters?.getParameter(WPM_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPM;
	}

	/**
	 * Gets the current words per cycle (WPC) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPC`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpc() {
		const parameter = this.providers.parameters?.getParameter(WPC_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPC;
	}

	/** Gets the `LibreReaderNode` at the current checkpoint. */
	get currentNode() {
		return this.#state.nodesList.get(this.#state.checkpoint);
	}

	/** Gets the first `LibreReaderNode` in the document. */
	get firstNode() {
		return this.#state.nodesList.get(0);
	}

	/** Gets the last `LibreReaderNode` in the document. */
	get lastNode() {
		return this.#state.nodesList.get(this.#state.nodesList.size - 1);
	}

	/**
	 * Gets the current value to display, consisting of the concatenated values of the next `wpc` nodes.
	 */
	get currentValue() {
		let value = '';
		for (let i = 0; i < this.wpc; i++) {
			const node = this.#state.nodesList.get(this.#state.checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}
		return value.trim();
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
