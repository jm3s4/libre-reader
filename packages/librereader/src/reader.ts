import { computed, effect, signal } from '@preact/signals-core';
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

	#parser: LibreReaderParser;
	#options: LibreReaderOptions;

	#nodesList = new Map<number, LibreReaderNode>();
	#checkpoint = signal(0);

	#isPlaying = signal(false);
	#isFinished = signal(false);
	#isRepeating = signal(false);

	#isFirstNodesLoaded = signal(false);
	#isAllNodesLoaded = signal(false);

	#MARKED_FOR_CHANGE = computed(() => [
		this.#checkpoint.value,
		this.#isPlaying.value,
		this.#isFinished.value,
		this.#isRepeating.value,
		this.#isFirstNodesLoaded.value,
		this.#isAllNodesLoaded.value,
	]);

	effect: typeof effect;

	get options() {
		return this.#options;
	}

	get currentNode() {
		return this.#nodesList.get(this.#checkpoint.value);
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
			const node = this.#nodesList.get(this.#checkpoint.value + i);
			if (node) {
				value += `${node.value} `;
			}
		}

		return value;
	}

	get isPlaying() {
		return this.#isPlaying.value;
	}

	get isFinished() {
		return this.#isFinished.value;
	}

	get isRepeating() {
		return this.#isRepeating.value;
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

		this.#parser = parser;
		this.#options = deepmerge(defaults(), options ?? {});

		this.#lazyLoadNodes();
		this.#registerProviders(providers ?? []);
		this.#registerPlugins(plugins ?? []);

		this.#checkpoint.value = this.options.spawnCheckpointAt;

		this.eventManager.emit('ready');

		effect(() => {
			if (this.#MARKED_FOR_CHANGE.value) {
				this.eventManager.emit('change', this.#MARKED_FOR_CHANGE.value);
			}
		});

		this.effect = effect.bind(this);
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
		for await (const node of this.#parser.getNodes()) {
			this.#nodesList.set(node.idx, node);

			if (!this.#isFirstNodesLoaded.value && this.#nodesList.size % this.options.wordsPerCycle === 0) {
				this.#isFirstNodesLoaded.value = true;
				this.eventManager.emit('nodes:loadFirstBatch');
			}
		}

		this.#isAllNodesLoaded.value = true;
		this.eventManager.emit('nodes:loadAll');
	}

	async play() {
		if (this.#isPlaying.value) {
			return;
		}

		this.eventManager.emit('play');

		if (this.#isFinished.value) {
			this.#checkpoint.value = -1;
		}

		this.#isPlaying.value = true;
		this.#isFinished.value = false;

		const waitTime = (60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle;

		while (this.#isPlaying.value) {
			this.goForward({ isAutomatic: true });

			if (this.#isAllNodesLoaded.value && this.currentNode?.idx === this.lastNode?.idx) {
				if (this.#isRepeating.value) {
					await sleep(waitTime * 2);

					this.#checkpoint.value = -1;
					this.eventManager.emit('repeat');
					continue;
				}

				this.#isPlaying.value = false;
				this.#isFinished.value = true;
				this.eventManager.emit('finish');
				break;
			}

			await sleep(waitTime);
		}
	}

	pause() {
		this.#isPlaying.value = false;

		this.eventManager.emit('pause');
	}

	reset() {
		this.#checkpoint.value = 0;
		this.#isPlaying.value = false;
		this.#isFinished.value = false;

		this.eventManager.emit('reset');
	}

	goToStart() {
		this.#checkpoint.value = 0;

		this.eventManager.emit('goToStart');
	}

	goToEnd() {
		this.#checkpoint.value = this.#nodesList.size - 1;

		this.eventManager.emit('goToEnd');
	}

	goBack({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying.value = isAutomatic;

		if (this.#checkpoint.value - this.options.wordsPerCycle < 0) {
			return;
		}

		this.#checkpoint.value -= this.options.wordsPerCycle;

		this.eventManager.emit('goBack');
	}

	goForward({ isAutomatic }: { isAutomatic: boolean } = { isAutomatic: false }) {
		this.#isPlaying.value = isAutomatic;

		if (this.#checkpoint.value + this.options.wordsPerCycle > this.#nodesList.size - 1) {
			return;
		}

		this.#checkpoint.value += this.options.wordsPerCycle;

		this.eventManager.emit('goForward');
	}

	togglePlay() {
		this.#isPlaying.value ? this.pause() : this.play();

		this.eventManager.emit('togglePlay');
	}

	toggleRepeat() {
		this.#isRepeating.value = !this.#isRepeating.value;

		this.eventManager.emit('toggleRepeat');
	}
}
