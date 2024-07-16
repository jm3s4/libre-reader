import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants.ts';
import type { LibreReaderNode } from './node.ts';
import type { ILibreReaderSettings } from './settings.ts';
import type { ILibreReaderStorage } from './storage.ts';

export interface ILibreReaderContext {
	state: Readonly<LibreReaderContextState>;
	nodesList: Readonly<Map<number, LibreReaderNode>>;
	wordsPerMinute: number;
	wordsPerCycle: number;
	firstNode: LibreReaderNode | undefined;
	lastNode: LibreReaderNode | undefined;
	currentNode: LibreReaderNode | undefined;
	currentText: string;
	currentProgress: number;
	remainingNodes: number;
	readingTime: number;
	subscribe(subscriber: LibreReaderContextSubscriber): () => void;
	set(newState: LibreReaderContextState): void;
	update(updater: LibreReaderContextUpdater, options?: LibreReaderContextUpdateOptions): void;
	reset(): void;
	getCurrentNodes(options?: GetCurrentNodesOptions): LibreReaderNode[];
	getPrecedingNodes(options?: GetPrecedingNodesOptions): LibreReaderNode[];
	getFollowingNodes(options?: GetFollowingNodesOptions): LibreReaderNode[];
	dispose(): void;
}

export interface ILibreReaderContextDependencies {
	storage: ILibreReaderStorage;
	settings: ILibreReaderSettings;
}

export interface LibreReaderContextState {
	checkpoint: number;
	isFinished: boolean;
	isPlaying: boolean;
	isFocused: boolean;
	hasLoadedFirstNodes: boolean;
	hasLoadedAllNodes: boolean;
}

const defaultState = (): LibreReaderContextState => ({
	checkpoint: 0,
	isFinished: true,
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

type LibreReaderContextUpdateOptions = {
	forceUpdate?: boolean;
};

export type GetCurrentNodesOptions = {
	fromCheckpoint?: number;
	size?: number;
};

export type GetPrecedingNodesOptions = {
	fromCheckpoint?: number;
	size?: number;
};

export type GetFollowingNodesOptions = {
	fromCheckpoint?: number;
	size?: number;
};

export type StoreContextStateCheckpoint = LibreReaderContextState['checkpoint'];

const STORE = 'context';

class LibreReaderContextFactory implements ILibreReaderContext {
	#dependencies: ILibreReaderContextDependencies;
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
		const { settings } = this.#dependencies;
		return settings.getEntryValue<number>(WPM_ID) ?? DEFAULT_WPM;
	}

	get wordsPerCycle() {
		const { settings } = this.#dependencies;
		return settings.getEntryValue<number>(WPC_ID) ?? DEFAULT_WPC;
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
		const totalNodes = this.nodesList.size;
		if (totalNodes === 0) {
			return 0;
		}

		return (this.#state.checkpoint / (totalNodes - 1)) * 100;
	}

	get remainingNodes() {
		const totalNodes = this.nodesList.size;
		return totalNodes - this.#state.checkpoint;
	}

	get readingTime() {
		return Math.ceil(this.remainingNodes / this.wordsPerMinute);
	}

	constructor(dependencies: ILibreReaderContextDependencies, options?: LibreReaderContextOptions) {
		this.#dependencies = dependencies;
		this.#options = { ...defaultOptions(), ...(options ?? {}) };
		this.#state = this.#options.initialState as LibreReaderContextState;

		this.#dependencies.storage.get<StoreContextStateCheckpoint>(STORE, 'checkpoint').then((checkpoint) => {
			this.update(() => ({
				checkpoint: checkpoint ?? this.#state.checkpoint,
			}));
		});
	}

	subscribe(subscriber: LibreReaderContextSubscriber) {
		this.#subscribers.add(subscriber);
		subscriber(this.#state);
		return () => this.#subscribers.delete(subscriber);
	}

	async set(newState: LibreReaderContextState) {
		this.#state = newState;
		await this.#dependencies.storage.set(STORE, 'checkpoint', this.#state.checkpoint);
		this.#notifySubscribers();
	}

	async update(updater: LibreReaderContextUpdater, options?: LibreReaderContextUpdateOptions) {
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
			await this.#dependencies.storage.set(STORE, 'checkpoint', this.#state.checkpoint);
			this.#notifySubscribers();
		}
	}

	async reset() {
		this.#state = defaultState();
		await this.#dependencies.storage.set(STORE, 'checkpoint', this.#state.checkpoint);
		this.#notifySubscribers();
	}

	async loadCheckpointFromStorage() {
		const storedCheckpoint = await this.#dependencies.storage.get<StoreContextStateCheckpoint>(STORE, 'checkpoint');
		this.update(() => ({ checkpoint: storedCheckpoint ?? defaultState().checkpoint }));
	}

	getCurrentNodes(options?: GetCurrentNodesOptions): LibreReaderNode[] {
		const checkpoint = options?.fromCheckpoint ?? this.#state.checkpoint;

		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > this.#nodesList.size - 1) {
			checkpointLookup = this.#nodesList.size - 1;
		}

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
		const checkpoint = options?.fromCheckpoint ?? this.#state.checkpoint;

		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > this.#nodesList.size - 1) {
			checkpointLookup = this.#nodesList.size - 1;
		}

		const precedingNodes: LibreReaderNode[] = [];

		for (let i = 1; i <= (options?.size ?? 0); i++) {
			const node = this.#nodesList.get(checkpointLookup - i);
			if (!node) {
				break;
			}

			precedingNodes.unshift(node);
		}

		return precedingNodes;
	}

	getFollowingNodes(options?: GetFollowingNodesOptions): LibreReaderNode[] {
		const checkpoint = options?.fromCheckpoint ?? this.#state.checkpoint;

		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > this.#nodesList.size - 1) {
			checkpointLookup = this.#nodesList.size - 1;
		}

		const followingNodes: LibreReaderNode[] = [];

		for (let i = this.wordsPerCycle; i <= (options?.size ?? 0); i++) {
			const node = this.#nodesList.get(checkpointLookup + i);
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

export function createContextFactory(dependencies: ILibreReaderContextDependencies) {
	return (options?: LibreReaderContextOptions): ILibreReaderContext => {
		return new LibreReaderContextFactory(dependencies, options);
	};
}
