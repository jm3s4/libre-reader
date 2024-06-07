import deepmerge from 'deepmerge';
import { sleep } from '../../../../packages/lectora/src/sleep.js';
import type { TextNode } from '../types.js';

export type Hooks = {
	/**
	 * Called when the reader store has been initialized.
	 */
	onInit?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has started or resumed the reading.
	 */
	onPlay?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has reached the end of the text.
	 */
	onFinish?: (reader: ReaderStore) => void;

	/**
	 * Called when the next reading node has been spawned.
	 */
	onNext?: (reader: ReaderStore) => void;

	/**
	 * Called when the previous reading node has been spawned.
	 */
	onPrev?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has paused the reading.
	 */
	onPause?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has started a repeation iteration having the repeat toggle on.
	 */
	onRepeat?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has reset the reading to the beginning.
	 */
	onReset?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has toggled the repeat mode.
	 */
	onToggleRepeat?: (reader: ReaderStore) => void;

	/**
	 * Called when the reader has toggled the zen mode.
	 */
	onToggleZenMode?: (reader: ReaderStore) => void;
};

export type ReaderStoreOptions = {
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

const defaults = (): ReaderStoreOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	highlightMode: 'single',
	spawnCheckpointAt: 0,
});

export class ReaderStore {
	nodes = $state<TextNode[]>([]);
	options = $state<ReaderStoreOptions>(defaults());
	hooks = $state<Hooks>({});

	// State
	#checkpoint = $state<number>(0);
	#isPlaying = $state<boolean>(false);
	#isFinished = $state<boolean>(false);
	#currentValue = $derived(
		this.nodes
			.slice(this.#checkpoint, this.#checkpoint + this.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' '),
	);
	#zenModeElement = $state<HTMLElement | undefined>();

	// Toggles
	isRepeating = $state<boolean>(false);
	isZenMode = $state<boolean>(false);

	get checkpoint() {
		return this.#checkpoint;
	}

	get isPlaying() {
		return this.#isPlaying;
	}

	get isFinished() {
		return this.#isFinished;
	}

	get currentValue() {
		return this.#currentValue;
	}

	set zenModeElement(element: HTMLElement | undefined) {
		this.#zenModeElement = element;
	}

	get zenModeElement() {
		return this.#zenModeElement;
	}

	get estimatedReadingTime() {
		return ((this.nodes.length + 1) / (this.options.wordsPerMinute * this.options.wordsPerCycle)).toFixed(2);
	}

	constructor(nodes: TextNode[], options?: Partial<ReaderStoreOptions>, hooks?: Hooks) {
		this.nodes = nodes;

		if (options) {
			this.options = deepmerge(defaults(), options ?? {});
		}

		if (hooks) {
			this.hooks = hooks;
		}

		this.#checkpoint = this.options.spawnCheckpointAt;

		$effect(() => {
			if (this.#isFinished) {
				this.hooks.onFinish?.(this);
			}
		});

		$effect(() => {
			if (this.isZenMode) {
				(this.#zenModeElement || document.body).requestFullscreen();
			} else if (document.fullscreenElement && document.fullscreenElement) {
				document.exitFullscreen();
			}
		});

		this.hooks.onInit?.(this);
	}

	async play() {
		if (this.#isPlaying) {
			// Prevent calling this function multiple times
			return;
		}

		this.hooks.onPlay?.(this);

		if (this.#isFinished) {
			this.#checkpoint = -1;
		}

		this.#isPlaying = true;
		this.#isFinished = false;

		while (this.#isPlaying) {
			const node = this.next();
			if (!node) {
				if (this.isRepeating) {
					this.#checkpoint = -1;
					continue;
				}

				this.#isPlaying = false;
				this.#isFinished = true;
				break;
			}

			await sleep((60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle);
		}
	}

	pause() {
		this.#isPlaying = false;

		this.hooks.onPause?.(this);
	}

	restart() {
		this.#isPlaying = false;
		this.#isFinished = false;
		this.#checkpoint = 0;

		this.hooks.onReset?.(this);
	}

	prev(): TextNode | undefined {
		if (this.#checkpoint - this.options.wordsPerCycle < 0) {
			return undefined;
		}

		this.#checkpoint -= this.options.wordsPerCycle;

		this.hooks.onPrev?.(this);

		return this.nodes[this.#checkpoint];
	}

	next(): TextNode | undefined {
		if (this.#checkpoint + this.options.wordsPerCycle > this.nodes.length - 1) {
			return undefined;
		}

		this.#checkpoint += this.options.wordsPerCycle;

		this.hooks.onNext?.(this);

		return this.nodes[this.#checkpoint];
	}

	togglePlay() {
		if (this.#isPlaying && !this.#isFinished) {
			this.pause();
		} else {
			this.play();
		}
	}

	toggleRepeat() {
		this.isRepeating = !this.isRepeating;

		this.hooks.onToggleRepeat?.(this);
	}

	toggleZenMode() {
		this.isZenMode = !this.isZenMode;

		this.hooks.onToggleZenMode?.(this);
	}
}
