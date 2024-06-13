import deepmerge from 'deepmerge';
import { LibreReaderEventManager } from './event.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderParser } from './parser.ts';
import { LibreReaderPluginManager, type Plugin } from './plugin.ts';
import type { InterfaceControlsProvider } from './providers/interfaceControls.ts';
import type { ShortcutsProvider } from './providers/shortcuts.ts';
import { sleep } from './sleep.ts';

export type LibreReaderProvidersFn = (reader: LibreReader) => void;

export type LibreReaderProviders = {
	shortcuts?: ShortcutsProvider;
	interfaceControls?: InterfaceControlsProvider;
};

export type LibreReaderOptions = {
	wordsPerMinute: number;
	wordsPerCycle: number;
	spawnCheckpointAt: number;
};

const defaults = (): LibreReaderOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	spawnCheckpointAt: 0,
});

export class LibreReader {
	eventManager: LibreReaderEventManager;
	pluginManager: LibreReaderPluginManager;

	providers: LibreReaderProviders = {};

	_parser: LibreReaderParser;
	_options: LibreReaderOptions;

	_nodesList: Map<number, LibreReaderNode> = new Map();
	_checkpoint = 0;

	isPlaying = false;
	isFinished = false;
	isRepeating = false;

	isFirstNodesLoaded = false;
	isAllNodesLoaded = false;

	get options() {
		return this._options;
	}

	get currentNode() {
		return this._nodesList.get(this._checkpoint);
	}

	get firstNode() {
		return this._nodesList.get(0);
	}

	get lastNode() {
		return this._nodesList.get(this._nodesList.size - 1);
	}

	get currentValue() {
		let value = '';

		for (let i = 0; i < this.options.wordsPerCycle; i++) {
			const node = this._nodesList.get(this._checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}

		return value;
	}

	constructor(
		parser: LibreReaderParser,
		{
			options,
			providers,
			plugins,
		}: {
			options?: Partial<LibreReaderOptions>;
			providers?: LibreReaderProvidersFn[];
			plugins?: Plugin[];
		},
	) {
		if (!parser) {
			throw new Error(
				'No parser provided. LibreReader requires a parser to process text nodes. Ensure you pass one of the supported parsers.',
			);
		}

		this.eventManager = new LibreReaderEventManager(this);
		this.pluginManager = new LibreReaderPluginManager(this);

		this._parser = parser;
		this._options = deepmerge(defaults(), options ?? {});

		this.#lazyLoadNodes();
		this.#registerProviders(providers ?? []);
		this.#registerPlugins(plugins ?? []);

		this._checkpoint = this.options.spawnCheckpointAt;

		this.eventManager.emit('ready');
	}

	#registerProviders(providersFn: LibreReaderProvidersFn[]) {
		for (const setupProvider of providersFn) {
			setupProvider(this);
		}
	}

	#registerPlugins(registrationList: Plugin[]) {
		for (const plugin of registrationList) {
			this.pluginManager.register(plugin);
		}
	}

	async #lazyLoadNodes() {
		for await (const node of this._parser.getNodes()) {
			this._nodesList.set(node.idx, node);

			if (!this.isFirstNodesLoaded && this._nodesList.size % this.options.wordsPerCycle === 0) {
				this.isFirstNodesLoaded = true;
				this.eventManager.emit('nodes:loadFirstBatch');
			}
		}

		this.isAllNodesLoaded = true;
		this.eventManager.emit('nodes:loadAll');
	}

	async play() {
		if (this.isPlaying) {
			return;
		}

		this.eventManager.emit('play');

		if (this.isFinished) {
			this._checkpoint = -1;
		}

		this.isPlaying = true;
		this.isFinished = false;

		const waitTime = (60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle;

		while (this.isPlaying) {
			this.goForward({ isAutomatic: true });

			if (this.isAllNodesLoaded && this.currentNode?.idx === this.lastNode?.idx) {
				if (this.isRepeating) {
					await sleep(waitTime * 2);

					this._checkpoint = -1;
					this.eventManager.emit('repeat');
					continue;
				}

				this.isPlaying = false;
				this.isFinished = true;
				this.eventManager.emit('finish');
				break;
			}

			await sleep(waitTime);
		}
	}

	pause() {
		this.isPlaying = false;

		this.eventManager.emit('pause');
	}

	reset() {
		this._checkpoint = 0;
		this.isPlaying = false;
		this.isFinished = false;

		this.eventManager.emit('reset');
	}

	goToStart() {
		this._checkpoint = 0;

		this.eventManager.emit('goToStart');
	}

	goToEnd() {
		this._checkpoint = this._nodesList.size - 1;

		this.eventManager.emit('goToEnd');
	}

	goBack({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.isPlaying = isAutomatic;

		if (this._checkpoint - this.options.wordsPerCycle < 0) {
			return;
		}

		this._checkpoint -= this.options.wordsPerCycle;

		this.eventManager.emit('goBack');
	}

	goForward({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.isPlaying = isAutomatic;

		if (this._checkpoint + this.options.wordsPerCycle > this._nodesList.size - 1) {
			return;
		}

		this._checkpoint += this.options.wordsPerCycle;

		this.eventManager.emit('goForward');
	}

	togglePlay() {
		this.isPlaying ? this.pause() : this.play();

		this.eventManager.emit('togglePlay');
	}

	toggleRepeat() {
		this.isRepeating = !this.isRepeating;

		this.eventManager.emit('toggleRepeat');
	}
}
