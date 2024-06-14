import { sleep } from '$lib/sleep';
import { defu } from 'defu';
import {
	type LibreReader,
	LibreReaderEventManager,
	type LibreReaderNode,
	type LibreReaderOptions,
	type LibreReaderParser,
	type LibreReaderPlugin,
	LibreReaderPluginManager,
	type LibreReaderProviderSetupFn,
	type LibreReaderProviders,
} from 'librereader';

const defaults = (): LibreReaderOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	spawnCheckpointAt: 0,
});

export class LibreReaderStore implements LibreReader {
	eventManager: LibreReaderEventManager;
	pluginManager: LibreReaderPluginManager;

	options = $state<LibreReaderOptions>(defaults());
	providers = $state<LibreReaderProviders>({});

	#parser: LibreReaderParser;

	#nodesList = $state<Map<number, LibreReaderNode>>(new Map());
	#checkpoint = $state(0);

	#isPlaying = $state(false);
	#isFinished = $state(false);
	#isRepeating = $state(false);

	#isFirstNodesLoaded = $state(false);
	#isAllNodesLoaded = $state(false);

	get currentNode() {
		return this.#nodesList.get(this.#checkpoint);
	}

	get firstNode() {
		return this.#nodesList.get(0);
	}

	get lastNode() {
		return this.#nodesList.get(this.#nodesList.size - 1);
	}

	get currentValue() {
		let value = '';

		for (let i = 0; i < this.options.wordsPerCycle; i++) {
			const node = this.#nodesList.get(this.#checkpoint + i);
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
			options,
			providers,
			plugins,
		}: {
			options?: Partial<LibreReaderOptions>;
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

		if (options) {
			this.options = defu(options, defaults());
		}

		this.#checkpoint = this.options.spawnCheckpointAt;

		if (providers?.length) {
			this.#registerProviders(providers ?? []);
		}

		if (plugins?.length) {
			this.#registerPlugins(plugins ?? []);
		}

		this.#lazyLoadNodes();

		this.eventManager.emit('ready');
	}

	#registerProviders(providersFn: LibreReaderProviderSetupFn[]) {
		for (const setupProvider of providersFn) {
			setupProvider(this);
		}
	}

	#registerPlugins(registrationList: LibreReaderPlugin[]) {
		for (const plugin of registrationList) {
			this.pluginManager.register(plugin);
		}
	}

	async #lazyLoadNodes() {
		for await (const node of this.#parser.getNodes()) {
			this.#nodesList.set(node.idx, node);

			if (!this.#isFirstNodesLoaded && this.#nodesList.size % this.options.wordsPerCycle === 0) {
				this.#isFirstNodesLoaded = true;
				this.eventManager.emit('nodes:loadFirstBatch');
			}
		}

		this.#isAllNodesLoaded = true;
		this.eventManager.emit('nodes:loadAll');
	}

	async play() {
		if (this.#isPlaying) {
			return;
		}

		this.eventManager.emit('play');

		if (this.#isFinished) {
			this.#checkpoint = -1;
		}

		this.#isPlaying = true;
		this.#isFinished = false;

		while (this.#isPlaying) {
			const waitTime = (60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle;

			this.goForward({ isAutomatic: true });

			if (this.#isAllNodesLoaded && this.currentNode?.idx === this.lastNode?.idx) {
				if (this.#isRepeating) {
					await sleep(waitTime * 2);

					this.#checkpoint = -1;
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
		this.#checkpoint = 0;
		this.#isPlaying = false;
		this.#isFinished = false;

		this.eventManager.emit('reset');
	}

	goToStart() {
		this.#isPlaying = false;
		this.#checkpoint = 0;

		this.eventManager.emit('goToStart');
	}

	goToEnd() {
		this.#isPlaying = false;
		this.#checkpoint = this.#nodesList.size - 1;

		this.eventManager.emit('goToEnd');
	}

	goBack({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying = isAutomatic;

		if (this.#checkpoint - this.options.wordsPerCycle < 0) {
			return;
		}

		this.#checkpoint -= this.options.wordsPerCycle;

		this.eventManager.emit('goBack');
	}

	goForward({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying = isAutomatic;

		if (this.#checkpoint + this.options.wordsPerCycle > this.#nodesList.size - 1) {
			return;
		}

		this.#checkpoint += this.options.wordsPerCycle;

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
}
