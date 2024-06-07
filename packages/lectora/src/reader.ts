import { computed, effect, signal } from '@preact/signals-core';
import deepmerge from 'deepmerge';
import { sleep } from './sleep.ts';
import type { LectoraNode } from './types.ts';

export type ReaderHooks = {
	/**
	 * Called when the reader store has been initialized.
	 */
	onInit?: (reader: Reader) => void;

	/**
	 * Called when the reader has started or resumed the reading.
	 */
	onPlay?: (reader: Reader) => void;

	/**
	 * Called when the reader has paused the reading.
	 */
	onPause?: (reader: Reader) => void;

	/**
	 * Called when the reader has restarted the reading to the beginning.
	 */
	onRestart?: (reader: Reader) => void;

	/**
	 * Called when the reader has started a repeation iteration having the repeat toggle on.
	 */
	onRepeat?: (reader: Reader) => void;

	/**
	 * Called when the next reading node has been spawned.
	 */
	onNext?: (reader: Reader) => void;

	/**
	 * Called when the previous reading node has been spawned.
	 */
	onPrev?: (reader: Reader) => void;

	/**
	 * Called when the reader has reached the end of the text.
	 */
	onFinish?: (reader: Reader) => void;

	/**
	 * Called when the reader has toggled the play state.
	 */
	onTogglePlay?: (reader: Reader) => void;

	/**
	 * Called when the reader has toggled the repeat mode.
	 */
	onToggleRepeat?: (reader: Reader) => void;
};

export type ReaderOptions = {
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

const defaults = (): ReaderOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	highlightMode: 'single',
	spawnCheckpointAt: 0,
});

export class Reader {
	nodes = signal<LectoraNode[]>([]);
	options = signal<ReaderOptions>(defaults());
	#hooks = signal<ReaderHooks>({});
	#checkpoint = signal<number>(0);
	#value = computed<string>(() =>
		this.nodes.value
			.slice(this.#checkpoint.value, this.#checkpoint.value + this.options.value.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' '),
	);
	#isPlaying = signal<boolean>(false);
	#isFinished = signal<boolean>(false);
	#isRepeating = signal<boolean>(false);

	get checkpoint() {
		return this.#checkpoint.value;
	}

	get value() {
		return this.#value.value;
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

	get estimatedReadingTime() {
		return (
			(this.nodes.value.length + 1) /
			(this.options.value.wordsPerMinute * this.options.value.wordsPerCycle)
		).toFixed(2);
	}

	constructor(nodes: LectoraNode[], options?: Partial<ReaderOptions>, hooks?: ReaderHooks) {
		this.nodes.value = nodes;
		this.options.value = deepmerge(this.options.value, options ?? {});
		this.#hooks.value = hooks ?? {};
		this.#checkpoint.value = this.options.value.spawnCheckpointAt;

		effect(() => {
			if (this.#isFinished.value) {
				this.#hooks.value.onFinish?.(this);
			}
		});

		this.#hooks.value.onInit?.(this);
	}

	play() {
		// biome-ignore lint/suspicious/noAsyncPromiseExecutor: <explanation>
		return new Promise<void>(async (resolve) => {
			if (this.#isPlaying.value) {
				// Prevent calling this function multiple times
				return;
			}

			this.#hooks.value.onPlay?.(this);

			if (this.#isFinished.value) {
				this.#checkpoint.value = -1;
			}

			this.#isPlaying.value = true;
			this.#isFinished.value = false;

			while (this.#isPlaying.value) {
				const node = this.next();
				if (!node) {
					if (this.#isRepeating.value) {
						this.#checkpoint.value = -1;
						this.#hooks.value.onRepeat?.(this);
						continue;
					}

					this.#isPlaying.value = false;
					this.#isFinished.value = true;
					break;
				}

				await sleep((60 / this.options.value.wordsPerMinute) * 1000 * this.options.value.wordsPerCycle);
			}

			resolve();
		});
	}

	pause() {
		this.#isPlaying.value = false;

		this.#hooks.value.onPause?.(this);
	}

	restart() {
		this.#isPlaying.value = false;
		this.#isFinished.value = false;
		this.#checkpoint.value = 0;

		this.#hooks.value.onRestart?.(this);
	}

	prev(): LectoraNode | undefined {
		if (this.#checkpoint.value - this.options.value.wordsPerCycle < 0) {
			return undefined;
		}

		this.#checkpoint.value -= this.options.value.wordsPerCycle;

		this.#hooks.value.onPrev?.(this);

		return this.nodes.value[this.#checkpoint.value];
	}

	next(): LectoraNode | undefined {
		if (this.#checkpoint.value + this.options.value.wordsPerCycle > this.nodes.value.length - 1) {
			return undefined;
		}

		this.#checkpoint.value += this.options.value.wordsPerCycle;

		this.#hooks.value.onNext?.(this);

		return this.nodes.value[this.#checkpoint.value];
	}

	togglePlay() {
		if (this.#isPlaying.value && !this.#isFinished.value) {
			this.pause();
		} else {
			this.play();
		}

		this.#hooks.value.onTogglePlay?.(this);
	}

	toggleRepeat() {
		this.#isRepeating.value = !this.#isRepeating.value;

		this.#hooks.value.onToggleRepeat?.(this);
	}
}
