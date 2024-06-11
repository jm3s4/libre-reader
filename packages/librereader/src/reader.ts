import deepmerge from 'deepmerge';
import type { LibreReaderPlugin } from '../src/plugins/index.ts';
import type { InterfaceControlsProvider } from './providers/interfaceControls.ts';
import type { ShortcutsProvider } from './providers/shortcuts.ts';
import { LibreReaderEventTarget } from './readerEvent.ts';
import { type LibreReaderNode, isLibreReaderChildNode } from './readerNode.ts';
import { sleep } from './sleep.ts';

export const DEFAULT_EVENTS = {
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
	nodes: LibreReaderNode[];
	options: LibreReaderOptions;
	providers: {
		shortcuts?: ShortcutsProvider;
		interfaceControls?: InterfaceControlsProvider;
	} = {};
	plugins: LibreReaderPlugin[] = [];

	_checkpoint = 0;

	_isPlaying = false;
	_isFinished = false;
	_isRepeating = false;

	//#region Getters & Setters
	get checkpoint() {
		return this._checkpoint;
	}

	get firstNode() {
		return this.nodes[0];
	}

	get lastNode() {
		return this.nodes.at(-1);
	}

	get currentNode() {
		return this.nodes[this.checkpoint];
	}

	get currentValue() {
		return this.nodes
			.slice(this._checkpoint, this._checkpoint + this.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => (isLibreReaderChildNode(node) ? node.value : ''))
			.join(' ');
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
		return ((this.nodes.length + 1) / (this.options.wordsPerMinute * this.options.wordsPerCycle)).toFixed(2);
	}
	//#endregion

	constructor(
		nodes: LibreReaderNode[],
		options?: Partial<LibreReaderOptions>,
		providers?: LibreReaderProviders,
		plugins?: LibreReaderPlugin[],
	) {
		super();

		this.nodes = nodes ?? [];
		this.options = deepmerge(defaults(), options ?? {});
		this.plugins = plugins ?? [];

		this._checkpoint = this.options.spawnCheckpointAt;

		for (const addProvider of providers ?? []) {
			addProvider(this);
		}

		for (const plugin of this.plugins) {
			plugin.setup(this);
		}
	}

	//#region Plugin
	registerPlugin(plugin: LibreReaderPlugin) {
		this.plugins.push(plugin);
		plugin.setup(this);
	}

	unregisterPlugin(plugin: LibreReaderPlugin) {
		this.plugins = this.plugins.filter((p) => p !== plugin);
		plugin.teardown?.(this);
	}
	//#endregion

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

				if (this.currentNode.id === this.lastNode?.id) {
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
		this._checkpoint = this.nodes.length - 1;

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
		if (this._checkpoint + this.options.wordsPerCycle > this.nodes.length - 1) {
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
