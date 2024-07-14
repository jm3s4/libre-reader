import type { LibreReaderNode } from './node.ts';
import type { LibreReader } from './reader.ts';
import {
	type ContextStoreCheckpoint,
	DB_STORE_CONTEXT,
	DB_STORE_CONTEXT_CHECKPOINT_KEY,
	type LibreReaderStorageManager,
} from './storage.ts';

/**
 * Represents the comprehensive state of the LibreReaderContext, encapsulating information
 * about the reader's progress, status, and user interaction state.
 */
export type LibreReaderContextState = {
	/**
	 * The current checkpoint within the content being read.
	 *
	 * Typically represents the word index that can be used to resume
	 * reading from a previous point.
	 */
	checkpoint: number;

	/**
	 * Indicates whether the user has finished reading the entire content.
	 */
	isFinished: boolean;

	/**
	 * Indicates whether the reader is currently in "play" mode,
	 * automatically advancing through the content.
	 */
	isPlaying: boolean;

	/**
	 * Specifies whether the reader is currently the primary focus of the user's interaction.
	 *
	 * This is typically used to determine if keyboard bindings should be active
	 * or if other UI elements (e.g., settings menus) are taking precedence.
	 *
	 * @remarks
	 * - The value is automatically set to `true` whenever there's an interaction with the reader.
	 */
	isFocused: boolean;

	/**
	 * Indicates whether the first set of content nodes has been loaded into the reader.
	 *
	 * This is often used to manage initial loading states and display placeholders
	 * while the reader is preparing the content for display.
	 */
	hasLoadedFirstNodes: boolean;

	/**
	 * Indicates whether all content nodes have been fully loaded into the reader.
	 *
	 * This is usually used to determine when to remove loading indicators and
	 * enable full interaction with the entire content.
	 */
	hasLoadedAllNodes: boolean;
};

const defaultState = (): LibreReaderContextState => ({
	checkpoint: 0,
	isFocused: true,
	isFinished: true,
	isPlaying: false,
	hasLoadedFirstNodes: false,
	hasLoadedAllNodes: false,
});

export type LibreReaderContextSubscriber = (state: LibreReaderContextState) => void;

type LibreReaderContextUpdateOptions = {
	/**
	 * If `true`, the context will be forced to update even if the state hasn't changed.
	 * This can be useful when you want to trigger an update in response to an external event
	 * and notify subscribers to trigger a change detection.
	 */
	forceUpdate?: boolean;
};

export type LibreReaderContextStoreCheckpoint = Required<Pick<LibreReaderContextState, 'checkpoint'>>;

/**
 * The central global context object that stores the state, nodes, and configuration for a LibreReader instance.
 * It manages the reading progress, and provides access to the reader's providers that can be used to modify the reader's behavior.
 */
export class LibreReaderContextManager {
	#reader: LibreReader;
	#readerStorage: LibreReaderStorageManager;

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

	constructor(reader: LibreReader, readerStorage: LibreReaderStorageManager) {
		this.#reader = reader;
		this.#readerStorage = readerStorage;

		this.loadCheckpointFromStorage();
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

	async loadCheckpointFromStorage() {
		const contextStoreCheckpoint = await this.#readerStorage.get<ContextStoreCheckpoint>({
			store: DB_STORE_CONTEXT,
			key: DB_STORE_CONTEXT_CHECKPOINT_KEY,
		});

		this.update(() => ({
			checkpoint: contextStoreCheckpoint ?? this.#state.checkpoint,
		}));
	}

	/**
	 * Sets a new context state to the provided value and notifies subscribers.
	 * @param state The new context state.
	 */
	async set(state: LibreReaderContextState) {
		this.#state = state;

		await this.#readerStorage.put<ContextStoreCheckpoint>({
			store: DB_STORE_CONTEXT,
			key: DB_STORE_CONTEXT_CHECKPOINT_KEY,
			value: state.checkpoint,
		});

		this.#notifySubscribers();
	}

	/**
	 * Updates the context state based on the provided updater function.
	 * @param updater A function that receives the current state and returns the new state.
	 * @param options.forceUpdate {@link LibreReaderContextUpdateOptions.forceUpdate}
	 */
	async update(
		updater: (state: LibreReaderContextState) => Partial<LibreReaderContextState>,
		options?: LibreReaderContextUpdateOptions,
	) {
		const newPartialState = updater(this.#state);
		const newState = { ...this.#state, ...newPartialState };

		if (!('isFocused' in newPartialState)) {
			newState.isFocused = true;
		}

		if (newState.checkpoint !== this.#state.checkpoint) {
			newState.isFinished = newState.checkpoint === this.#nodesList.size - 1;
		}

		const isStateChanged = JSON.stringify(this.#state) !== JSON.stringify(newState);
		if (options?.forceUpdate || isStateChanged) {
			this.#state = newState;

			await this.#readerStorage.put<ContextStoreCheckpoint>({
				store: DB_STORE_CONTEXT,
				key: DB_STORE_CONTEXT_CHECKPOINT_KEY,
				value: newState.checkpoint,
			});

			this.#notifySubscribers();
		}
	}

	/** Resets the context to its initial state. */
	async reset() {
		this.#state = defaultState();

		await this.#readerStorage.put<ContextStoreCheckpoint>({
			store: DB_STORE_CONTEXT,
			key: DB_STORE_CONTEXT_CHECKPOINT_KEY,
			value: this.#state.checkpoint,
		});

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
