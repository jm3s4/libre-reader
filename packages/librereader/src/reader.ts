import deepmerge from 'deepmerge';
import { createFinishEvent } from './events/finish.ts';
import { createGoToEndEvent } from './events/goToEnd.ts';
import { createGoToStartEvent } from './events/goToStart.ts';
import { createNextEvent } from './events/next.ts';
import { createPauseEvent } from './events/pause.ts';
import { createPlayEvent } from './events/play.ts';
import { createPrevEvent } from './events/prev.ts';
import { createRepeatEvent } from './events/repeat.ts';
import { createTogglePlayEvent } from './events/togglePlay.ts';
import { createToggleRepeatEvent } from './events/toggleRepeat.ts';
import type { LibreReaderPlugin } from './plugin.ts';
import type { InterfaceControlsProvider } from './providers/interfaceControls.ts';
import type { ShortcutsProvider } from './providers/shortcuts.ts';
import { LibreReaderEventTarget } from './readerEvent.ts';
import { sleep } from './sleep.ts';
import type { LibreReaderNode } from './types.ts';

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

	protected _checkpoint = 0;

	protected _isPlaying = false;
	protected _isFinished = false;
	protected _isRepeating = false;

	//#region Getters & Setters
	private set checkpoint(value: number) {
		this._checkpoint = value;
	}

	get checkpoint() {
		return this._checkpoint;
	}

	private set value(value: string) {
		this.value = value;
	}

	get value() {
		return this.nodes
			.slice(this._checkpoint, this._checkpoint + this.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' ');
	}

	private set isPlaying(value: boolean) {
		this._isPlaying = value;
	}

	get isPlaying() {
		return this._isPlaying;
	}

	private set isFinished(value: boolean) {
		this._isFinished = value;
	}

	get isFinished() {
		return this._isFinished;
	}

	private set isRepeating(value: boolean) {
		this._isRepeating = value;
	}

	get isRepeating() {
		return this._isRepeating;
	}

	private set estimatedReadingTime(value: string) {
		this.estimatedReadingTime = value;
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

			this.dispatchEvent(createPlayEvent());

			if (this._isFinished) {
				this._checkpoint = -1;
			}

			this._isPlaying = true;
			this._isFinished = false;

			while (this._isPlaying) {
				const node = this.next();
				if (!node) {
					if (this._isRepeating) {
						this._checkpoint = -1;
						this.dispatchEvent(createRepeatEvent());
						continue;
					}

					this._isPlaying = false;
					this._isFinished = true;
					this.dispatchEvent(createFinishEvent());
					break;
				}

				await sleep((60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle);
			}

			resolve();
		});
	}

	pause() {
		this._isPlaying = false;

		this.dispatchEvent(createPauseEvent());
	}

	goToStart() {
		this._isPlaying = false;
		this._isFinished = false;
		this._checkpoint = 0;

		this.dispatchEvent(createGoToStartEvent());
	}

	goToEnd() {
		this._isPlaying = false;
		this._isFinished = true;
		this._checkpoint = this.nodes.length - 1;

		this.dispatchEvent(createGoToEndEvent());
	}

	prev(): LibreReaderNode | undefined {
		if (this._checkpoint - this.options.wordsPerCycle < 0) {
			return undefined;
		}

		this._checkpoint -= this.options.wordsPerCycle;

		this.dispatchEvent(createPrevEvent());

		return this.nodes[this._checkpoint];
	}

	next(): LibreReaderNode | undefined {
		if (this._checkpoint + this.options.wordsPerCycle > this.nodes.length - 1) {
			return undefined;
		}

		this._checkpoint += this.options.wordsPerCycle;

		this.dispatchEvent(createNextEvent());

		return this.nodes[this._checkpoint];
	}

	//#region Toggles
	togglePlay() {
		if (this._isPlaying && !this._isFinished) {
			this.pause();
		} else {
			this.play();
		}

		this.dispatchEvent(createTogglePlayEvent());
	}

	toggleRepeat() {
		this._isRepeating = !this._isRepeating;

		this.dispatchEvent(createToggleRepeatEvent());
	}
	//#endregion
}
