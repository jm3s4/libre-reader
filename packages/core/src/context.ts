import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants.ts';
import type { LibreReaderNode } from './node.ts';
import type { ILibreReaderSettings } from './settings.ts';
import type { ILibreReaderStorage } from './storage.ts';

export interface LibreReaderContextState {
	checkpoint: number;
	isFinished: boolean;
	isPlaying: boolean;
	isFocused: boolean;
	hasLoadedFirstNodes: boolean;
	hasLoadedAllNodes: boolean;
}

export const defaultState = (): LibreReaderContextState => ({
	checkpoint: 0,
	isFinished: false,
	isPlaying: false,
	isFocused: true,
	hasLoadedFirstNodes: false,
	hasLoadedAllNodes: false,
});

export type LibreReaderContextOptions = {
	initialState?: Partial<Pick<LibreReaderContextState, 'checkpoint' | 'isFinished' | 'isPlaying' | 'isFocused'>>;
};

const defaultOptions = (): LibreReaderContextOptions => ({
	initialState: defaultState(),
});

type LibreReaderContextSubscriber = (state: LibreReaderContextState) => void;

type LibreReaderContextUpdater = (state: LibreReaderContextState) => Partial<LibreReaderContextState>;

export type GetCurrentNodesOptions = {
	fromCheckpoint?: number;
};

export type GetPrecedingNodesOptions = {
	fromCheckpoint?: number;
	size?: number;
};

const DEFAULT_GET_PRECEDING_NODES_SIZE = 10;

export type GetFollowingNodesOptions = {
	fromCheckpoint?: number;
	size?: number;
};

const DEFAULT_GET_FOLLOWING_NODES_SIZE = 10;

export type StoreContextState = Required<Pick<LibreReaderContextState, 'checkpoint' | 'isFinished'>>;

const STORE = 'context';

export interface ILibreReaderContext {
	state: LibreReaderContextState;
	nodesList: Map<number, LibreReaderNode>;
	wordsPerMinute: number;
	wordsPerCycle: number;
	firstNode?: LibreReaderNode;
	lastNode?: LibreReaderNode;
	currentNode?: LibreReaderNode;
	currentText: string;
	currentProgress: number;
	remainingNodes: number;
	readingTime: number;
	subscribe(subscriber: LibreReaderContextSubscriber): () => void;
	set(state: LibreReaderContextState): void;
	reset(): void;
	update(updater: LibreReaderContextUpdater): void;
	getCurrentNodes(options?: GetCurrentNodesOptions): LibreReaderNode[];
	getPrecedingNodes(options?: GetPrecedingNodesOptions): LibreReaderNode[];
	getFollowingNodes(options?: GetFollowingNodesOptions): LibreReaderNode[];
	dispose(): void;
}

export class LibreReaderContext implements ILibreReaderContext {
	#storage: ILibreReaderStorage;
	#settings: ILibreReaderSettings;
	#options: LibreReaderContextOptions;
	#nodesList = new Map<number, LibreReaderNode>();
	#subscribers = new Set<LibreReaderContextSubscriber>();
	#state: LibreReaderContextState;

	get state() {
		return Object.freeze(this.#state);
	}

	get nodesList() {
		return Object.freeze(this.#nodesList);
	}

	get wordsPerMinute() {
		return this.#settings.getEntryValue<number>(WPM_ID) ?? DEFAULT_WPM;
	}

	get wordsPerCycle() {
		return this.#settings.getEntryValue<number>(WPC_ID) ?? DEFAULT_WPC;
	}

	get firstNode() {
		return this.#nodesList.get(0);
	}

	get lastNode() {
		return this.#nodesList.get(this.#nodesList.size - 1);
	}

	get currentNode() {
		return this.#nodesList.get(this.#state.checkpoint);
	}

	get currentText() {
		let value = '';

		for (let i = 0; i < this.wordsPerCycle; i++) {
			const node = this.nodesList.get(this.#state.checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}

		return value.trim();
	}

	get currentProgress() {
		if (this.nodesList.size === 0) {
			return 0;
		}

		return (this.#state.checkpoint / (this.nodesList.size - 1)) * 100;
	}

	get remainingNodes() {
		return this.nodesList.size - 1 - this.#state.checkpoint;
	}

	get readingTime() {
		return Math.ceil(this.remainingNodes / this.wordsPerMinute);
	}

	constructor(storage: ILibreReaderStorage, settings: ILibreReaderSettings, options?: LibreReaderContextOptions) {
		this.#storage = storage;
		this.#settings = settings;
		this.#options = { ...defaultOptions(), ...(options ?? {}) };
		this.#state = { ...defaultState(), ...this.#options.initialState };

		this.#storage.get<StoreContextState>(STORE, 'state').then((state) => {
			this.set({
				checkpoint: state?.checkpoint ?? this.#state.checkpoint,
				isFinished: state?.isFinished ?? this.#state.isFinished,
				isFocused: this.#state.isFocused,
				isPlaying: this.#state.isPlaying,
				hasLoadedFirstNodes: this.#state.hasLoadedFirstNodes,
				hasLoadedAllNodes: this.#state.hasLoadedAllNodes,
			});
		});
	}

	subscribe(subscriber: LibreReaderContextSubscriber) {
		this.#subscribers.add(subscriber);
		subscriber(this.#state);
		return () => this.#subscribers.delete(subscriber);
	}

	set(newState: LibreReaderContextState) {
		this.#state = newState;
		this.#notifySubscribers();
	}

	update(updater: LibreReaderContextUpdater) {
		const newPartialState = updater(this.#state);
		const newState = { ...this.#state, ...newPartialState };

		if (!('isFocused' in newPartialState)) {
			newState.isFocused = true;
		}

		if (newState.checkpoint !== this.#state.checkpoint) {
			newState.isFinished = newState.checkpoint === this.#nodesList.size - 1;
		}

		const isStateChanged = JSON.stringify(this.#state) !== JSON.stringify(newState);
		if (isStateChanged) {
			this.#state = newState;
			this.#notifySubscribers();
		}
	}

	reset() {
		this.#state = defaultState();
		this.#notifySubscribers();
	}

	getCurrentNodes(options?: GetCurrentNodesOptions): LibreReaderNode[] {
		const checkpoint = options?.fromCheckpoint ?? this.#state.checkpoint;
		const checkpointLookup = Math.max(0, Math.min(checkpoint, this.#nodesList.size - 1));
		const nodes: LibreReaderNode[] = [];

		for (let i = 0; i < this.wordsPerCycle; i++) {
			const node = this.#nodesList.get(checkpointLookup + i);
			if (!node) {
				break;
			}

			nodes.push(node);
		}

		return nodes;
	}

	getPrecedingNodes(options?: GetPrecedingNodesOptions): LibreReaderNode[] {
		const { fromCheckpoint = this.#state.checkpoint, size = DEFAULT_GET_PRECEDING_NODES_SIZE } = options ?? {};
		const start = 1;
		const end = start + size;

		const precedingNodes: LibreReaderNode[] = [];

		for (let i = start; i < end; i++) {
			const node = this.#nodesList.get(fromCheckpoint - i);
			if (!node) {
				break;
			}
			precedingNodes.unshift(node);
		}

		return precedingNodes;
	}

	getFollowingNodes(options?: GetFollowingNodesOptions): LibreReaderNode[] {
		const { fromCheckpoint = this.#state.checkpoint, size = DEFAULT_GET_FOLLOWING_NODES_SIZE } = options ?? {};
		const start = Math.max(0, Math.min(fromCheckpoint, this.#nodesList.size - 1)) + this.wordsPerCycle;
		const end = start + size;
		const followingNodes: LibreReaderNode[] = [];

		for (let i = start; i < end; i++) {
			const node = this.#nodesList.get(i);
			if (!node) {
				break;
			}
			followingNodes.push(node);
		}

		return followingNodes;
	}

	dispose() {
		this.#state = defaultState();
		this.#nodesList.clear();
		this.#subscribers.clear();
	}

	#notifySubscribers() {
		for (const notifySubscriber of this.#subscribers) {
			notifySubscriber(this.#state);
		}
	}
}
