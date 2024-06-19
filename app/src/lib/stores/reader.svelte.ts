import { sleep } from '$lib/sleep';
import {
	type AdjacentNodeChunks,
	type AdjacentNodeChunksOptions,
	DEFAULT_WPC,
	DEFAULT_WPM,
	type LibreReader,
	LibreReaderEventManager,
	type LibreReaderNode,
	type LibreReaderParser,
	type LibreReaderPlugin,
	LibreReaderPluginManager,
	type LibreReaderProviderSetupFn,
	type LibreReaderProviders,
	WPC_ID,
	WPM_ID,
	defaultAdjacentNodeChunkOptions,
} from 'librereader';

const DEFAULT_NODES_LIST = new Map<number, LibreReaderNode>();
const DEFAULT_CHECKPOINT = 0;
const DEFAULT_IS_PLAYING = false;
const DEFAULT_IS_FINISHED = false;
const DEFAULT_IS_REPEATING = false;
const DEFAULT_IS_FIRST_NODES_LOADED = false;
const DEFAULT_IS_ALL_NODES_LOADED = false;

export class LibreReaderStore implements LibreReader {
	eventManager: LibreReaderEventManager;
	pluginManager: LibreReaderPluginManager;

	providers = $state<LibreReaderProviders>({});

	nodesList = $state<Map<number, LibreReaderNode>>(DEFAULT_NODES_LIST);
	checkpoint = $state(DEFAULT_CHECKPOINT);

	#parser: LibreReaderParser;

	#isPlaying = $state(DEFAULT_IS_PLAYING);
	#isFinished = $state(DEFAULT_IS_FINISHED);
	#isRepeating = $state(DEFAULT_IS_REPEATING);

	#isFirstNodesLoaded = $state(DEFAULT_IS_FIRST_NODES_LOADED);
	#isAllNodesLoaded = $state(DEFAULT_IS_ALL_NODES_LOADED);

	/**
	 * Gets the words per minute (WPM) value from the plugin "essentials". If the provider isn't
	 * registered, returns the default value (300).
	 *
	 * This option can be overriden by another plugin by swapping the parameter using the same ID.
	 * That could be useful for changing the restraints of the parameter like the minimum, maximum, and step restrictions.
	 */
	get wpm() {
		const parameter = this.providers.pluginParameters?.getParameter(WPM_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPM;
	}

	/**
	 * Gets the words per minute (WPC) value from the plugin "essentials". If the provider isn't
	 * registered, returns the default value (1).
	 *
	 * This option can be overriden by another plugin by swapping the
	 * That could be useful for changing the restraints of the parameter like the minimum, maximum, and step restrictions.
	 */
	get wpc() {
		const parameter = this.providers.pluginParameters?.getParameter(WPC_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPC;
	}

	get currentNode() {
		return this.nodesList.get(this.checkpoint);
	}

	get firstNode() {
		return this.nodesList.get(0);
	}

	get lastNode() {
		return this.nodesList.get(this.nodesList.size - 1);
	}

	get currentValue() {
		let value = '';

		for (let i = 0; i < this.wpc; i++) {
			const node = this.nodesList.get(this.checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}

		return value;
	}

	get isPlaying() {
		return this.#isPlaying;
	}

	get isFinished() {
		return this.#isFinished;
	}

	get isRepeating() {
		return this.#isRepeating;
	}

	get firstNodesLoaded() {
		return this.#isFirstNodesLoaded;
	}

	get isAllNodesLoaded() {
		return this.#isAllNodesLoaded;
	}

	constructor(
		parser: LibreReaderParser,
		{
			providers,
			plugins,
		}: {
			providers?: LibreReaderProviderSetupFn[];
			plugins?: LibreReaderPlugin[];
		},
	) {
		if (!parser) {
			throw new Error(
				'No parser provided. LibreReader requires a parser to process text nodes. Ensure you pass one of the supported parsers.',
			);
		}

		this.eventManager = new LibreReaderEventManager(this);
		this.pluginManager = new LibreReaderPluginManager(this);

		this.#parser = parser;

		if (providers?.length) {
			this.#registerProviders(providers ?? []);
		}

		if (plugins?.length) {
			this.#registerPlugins(plugins ?? []);
		}

		this.#lazyLoadNodes();

		this.eventManager.emit('ready');
	}

	#clear() {
		this.nodesList = DEFAULT_NODES_LIST;
		this.checkpoint = DEFAULT_CHECKPOINT;
		this.#isPlaying = DEFAULT_IS_PLAYING;
		this.#isFinished = DEFAULT_IS_FINISHED;
		this.#isRepeating = DEFAULT_IS_REPEATING;
		this.#isFirstNodesLoaded = DEFAULT_IS_FIRST_NODES_LOADED;
		this.#isAllNodesLoaded = DEFAULT_IS_ALL_NODES_LOADED;
	}

	#registerProviders(providersFn: LibreReaderProviderSetupFn[]) {
		for (const linkProvider of providersFn) {
			linkProvider(this);
		}
	}

	#registerPlugins(registrationList: LibreReaderPlugin[]) {
		for (const plugin of registrationList) {
			this.pluginManager.register(plugin);
		}
	}

	async #lazyLoadNodes() {
		for await (const node of this.#parser.getNodes()) {
			this.nodesList.set(node.id, node);

			if (!this.#isFirstNodesLoaded && this.nodesList.size % this.wpc === 0) {
				this.#isFirstNodesLoaded = true;
				this.eventManager.emit('nodes:loadFirstBatch');
			}
		}

		this.#isAllNodesLoaded = true;
		this.eventManager.emit('nodes:loadAll');
	}

	rebootParser(parser: LibreReaderParser) {
		this.#clear();

		this.#parser = parser;

		this.#lazyLoadNodes();

		this.eventManager.emit('rebootParser');
	}

	async play() {
		if (this.#isPlaying) {
			return;
		}

		this.eventManager.emit('play');

		if (this.#isFinished) {
			this.checkpoint = -1;
		}

		this.#isPlaying = true;
		this.#isFinished = false;

		while (this.#isPlaying) {
			const waitTime = (60 / this.wpm) * 1000 * this.wpc;

			this.goForward({ isAutomatic: true });

			if (this.#isAllNodesLoaded && this.currentNode?.id === this.lastNode?.id) {
				if (this.#isRepeating) {
					await sleep(waitTime * 2);

					this.checkpoint = -1;
					this.eventManager.emit('repeat');
					continue;
				}

				this.#isPlaying = false;
				this.#isFinished = true;
				this.eventManager.emit('finish');
				break;
			}

			await sleep(waitTime);
		}
	}

	pause() {
		this.#isPlaying = false;

		this.eventManager.emit('pause');
	}

	reset() {
		this.checkpoint = DEFAULT_CHECKPOINT;
		this.#isPlaying = DEFAULT_IS_PLAYING;
		this.#isFinished = DEFAULT_IS_FINISHED;

		this.eventManager.emit('reset');
	}

	goToStart() {
		this.#isPlaying = false;
		this.checkpoint = 0;

		this.eventManager.emit('goToStart');
	}

	goToEnd() {
		this.#isPlaying = false;
		this.checkpoint = this.nodesList.size - 1;

		this.eventManager.emit('goToEnd');
	}

	goBack({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying = isAutomatic;

		if (this.checkpoint - this.wpc < 0) {
			return;
		}

		this.checkpoint -= this.wpc;

		this.eventManager.emit('goBack');
	}

	goForward({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying = isAutomatic;

		if (this.checkpoint + this.wpc > this.nodesList.size - 1) {
			return;
		}

		this.checkpoint += this.wpc;

		this.eventManager.emit('goForward');
	}

	togglePlay() {
		this.#isPlaying ? this.pause() : this.play();

		this.eventManager.emit('togglePlay');
	}

	toggleRepeat() {
		this.#isRepeating = !this.#isRepeating;

		this.eventManager.emit('toggleRepeat');
	}

	//#region Utils
	generateNodeChunks(checkpoint: number): LibreReaderNode[] {
		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > this.nodesList.size - 1) {
			checkpointLookup = this.nodesList.size - 1;
		}

		const nodes: LibreReaderNode[] = [];

		for (let i = 0; i < this.wpc; i++) {
			const node = this.nodesList.get(checkpointLookup + i);
			node && nodes.push(node);
		}

		return nodes;
	}

	generateAdjacentNodeChunks(
		checkpoint: number,
		options: AdjacentNodeChunksOptions = defaultAdjacentNodeChunkOptions(),
	): AdjacentNodeChunks {
		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > this.nodesList.size - 1) {
			checkpointLookup = this.nodesList.size - 1;
		}

		const precedingNodes: LibreReaderNode[] = [];
		const followingNodes: LibreReaderNode[] = [];

		for (let i = 1; i <= (options.precedingNodeSize ?? 0); i++) {
			const node = this.nodesList.get(checkpointLookup - i);
			node && precedingNodes.unshift(node);
		}

		for (let i = 1; i <= (options.followingNodeSize ?? 0); i++) {
			const node = this.nodesList.get(checkpointLookup + i);
			node && followingNodes.push(node);
		}
		return { precedingNodes, followingNodes };
	}
	//#endregion
}
