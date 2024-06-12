import deepmerge from 'deepmerge';
import { LibreReaderEventTarget } from './event.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderParser } from './parser.ts';
import type { LibreReaderPlugin, PluginTeardownFn } from './plugin.ts';
import type { InterfaceControlsProvider } from './providers/interfaceControls.ts';
import type { ShortcutsProvider } from './providers/shortcuts.ts';
import { sleep } from './sleep.ts';

export const DEFAULT_EVENTS = {
	displayNodesLoad: 'displaynodesload',
	allNodesLoad: 'allnodesload',
	play: 'play',
	pause: 'pause',
	finish: 'finish',
	repeat: 'repeat',
	goToStart: 'gotostart',
	goToEnd: 'gotoend',
	prev: 'prev',
	next: 'next',
	togglePlay: 'toggleplay',
	toggleRepeat: 'togglerepeat',
	stateChange: 'statechange',
};

export type LibreReaderOptions = {
	/**
	 * The number of words shown per minute.
	 *
	 * @default 300
	 */
	wordsPerMinute: number;

	/**
	 * The number of words shown at once per play cycle.
	 *
	 * @default 1
	 */
	wordsPerCycle: number;

	/**
	 * The highlight mode to improve readability of a word.
	 * - `none` - no highlighting at all
	 * - `single` - highlight the middle character of a word or a words batch
	 * - `all` - highlight the middle character of every word in a words batch
	 *
	 * @default 'single'
	 */
	highlightMode: 'none' | 'single' | 'all';

	/**
	 * Determines the position in the text to start reading from.
	 *
	 * @default 0
	 */
	spawnCheckpointAt: number;
};

export type LibreReaderProviders = ((reader: LibreReader) => void)[];

const defaults = (): LibreReaderOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	highlightMode: 'single',
	spawnCheckpointAt: 0,
});

export class LibreReader extends LibreReaderEventTarget {
	parser: LibreReaderParser;
	options: LibreReaderOptions;
	providers: {
		shortcuts?: ShortcutsProvider;
		interfaceControls?: InterfaceControlsProvider;
	} = {};
	plugins: { plugin: LibreReaderPlugin; teardownFn?: PluginTeardownFn }[] = [];

	_nodes: Map<number, LibreReaderNode> = new Map();
	_checkpoint = 0;

	_isPlaying = false;
	_isFinished = false;
	_isRepeating = false;

	_isFirstDysplayableNodesBatchLoaded = false;
	_isAllDisplayableNodesLoaded = false;

	//#region Getters & Setters
	get checkpoint() {
		return this._checkpoint;
	}

	get currentNode() {
		return this._nodes.get(this._checkpoint) ?? this.firstNode;
	}

	get firstNode() {
		return this._nodes.get(0);
	}

	get lastNode() {
		return this._nodes.get(this._nodes.size - 1);
	}

	get currentValue() {
		let value = '';

		for (let i = 0; i < this.options.wordsPerCycle; i++) {
			const node = this._nodes.get(this._checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}

		return value;
	}

	get isPlaying() {
		return this._isPlaying;
	}

	get isFinished() {
		return this._isFinished;
	}

	get isRepeating() {
		return this._isRepeating;
	}

	get estimatedReadingTime() {
		return ((this._nodes.size + 1) / (this.options.wordsPerMinute * this.options.wordsPerCycle)).toFixed(2);
	}
	//#endregion

	constructor(
		parser: LibreReaderParser,
		options?: Partial<LibreReaderOptions>,
		providers?: LibreReaderProviders,
		plugins?: LibreReaderPlugin[],
	) {
		super();

		if (!parser) {
			throw new Error(
				'No parser provided. LibreReader requires a parser to process text nodes. Ensure you pass one of the supported parsers.',
			);
		}

		this.parser = parser;
		this.options = deepmerge(defaults(), options ?? {});

		this._checkpoint = this.options.spawnCheckpointAt;

		this.#lazyLoadNodes();

		for (const registerProvider of providers ?? []) {
			registerProvider(this);
		}

		for (const plugin of plugins ?? []) {
			this.registerPlugin(plugin);
		}
	}

	//#region Plugin
	registerPlugin(plugin: LibreReaderPlugin) {
		const teardownFn = plugin.setup(this) as PluginTeardownFn;
		this.plugins.push({ plugin, teardownFn });
	}

	unregisterPlugin(plugin: LibreReaderPlugin) {
		const idx = this.plugins.findIndex((p) => p.plugin === plugin);
		if (idx !== -1) {
			const { teardownFn } = this.plugins[idx];

			teardownFn?.(this);

			this.plugins.splice(idx, 1);
		}
	}
	//#endregion

	async #lazyLoadNodes() {
		for await (const node of this.parser.getNodes()) {
			this._nodes.set(node.idx, node);

			if (!this._isFirstDysplayableNodesBatchLoaded && this._nodes.size % this.options.wordsPerCycle === 0) {
				this.dispatchEvent(
					new CustomEvent(DEFAULT_EVENTS.displayNodesLoad, {
						detail: {
							reader: this,
						},
					}),
				);

				this._isFirstDysplayableNodesBatchLoaded = true;
			}
		}

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.allNodesLoad, {
				detail: {
					reader: this,
				},
			}),
		);

		this._isAllDisplayableNodesLoaded = true;
	}

	play() {
		// biome-ignore lint/suspicious/noAsyncPromiseExecutor: <explanation>
		return new Promise<void>(async (resolve) => {
			if (this._isPlaying) {
				// Prevent calling this function multiple times
				return resolve();
			}

			this.dispatchEvent(
				new CustomEvent(DEFAULT_EVENTS.play, {
					detail: {
						reader: this,
					},
				}),
			);

			if (this._isFinished) {
				this._checkpoint = -1;
			}

			this._isPlaying = true;
			this._isFinished = false;

			while (this._isPlaying) {
				this.next();
				console.log(this.currentNode);

				if (this._isAllDisplayableNodesLoaded && this.currentNode?.idx === this.lastNode?.idx) {
					if (this._isRepeating) {
						this._checkpoint = -1;

						this.dispatchEvent(
							new CustomEvent(DEFAULT_EVENTS.repeat, {
								detail: {
									reader: this,
								},
							}),
						);

						continue;
					}

					this._isPlaying = false;
					this._isFinished = true;

					this.dispatchEvent(
						new CustomEvent(DEFAULT_EVENTS.finish, {
							detail: {
								reader: this,
							},
						}),
					);

					break;
				}

				await sleep((60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle);
			}

			resolve();
		});
	}

	pause() {
		this._isPlaying = false;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.pause, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	goToStart() {
		this._isPlaying = false;
		this._isFinished = false;
		this._checkpoint = 0;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.goToStart, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	goToEnd() {
		this._isPlaying = false;
		this._isFinished = true;
		this._checkpoint = this._nodes.size - 1;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.goToEnd, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	prev() {
		if (this._checkpoint - this.options.wordsPerCycle < 0) {
			return undefined;
		}

		this._checkpoint -= this.options.wordsPerCycle;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.prev, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	next() {
		if (this._checkpoint + this.options.wordsPerCycle > this._nodes.size - 1) {
			return undefined;
		}

		this._checkpoint += this.options.wordsPerCycle;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.next, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	//#region Toggles
	togglePlay() {
		if (this._isPlaying && !this._isFinished) {
			this.pause();
		} else {
			this.play();
		}

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.togglePlay, {
				detail: {
					reader: this,
				},
			}),
		);
	}

	toggleRepeat() {
		this._isRepeating = !this._isRepeating;

		this.dispatchEvent(
			new CustomEvent(DEFAULT_EVENTS.toggleRepeat, {
				detail: {
					reader: this,
				},
			}),
		);
	}
	//#endregion
}
