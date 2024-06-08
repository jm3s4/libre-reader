import { computed, effect, signal } from '@preact/signals-core';
import deepmerge from 'deepmerge';
import type { LibreReaderPlugin } from './plugin.ts';
import type { InterfaceControlsProvider } from './providers/interface-controls.ts';
import type { ShortcutsProvider } from './providers/shortcuts.ts';
import { sleep } from './sleep.ts';
import type { LibreReaderNode } from './types.ts';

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
	 * Called when the reader has started a repeation iteration having the repeat toggle on.
	 */
	onRepeat?: (reader: Reader) => void;

	/**
	 * Called when the reader has gone to the start of the text.
	 */
	onGoToStart?: (reader: Reader) => void;

	/**
	 * Called when the reader has gone to the end of the text.
	 */
	onGoToEnd?: (reader: Reader) => void;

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

	/**
	 * Custom events that are automatically triggered by the reader and can be used to add custom behavior.
	 */
	hooks: ReaderHooks;

	/**
	 * Custom plugins that are automatically initialized by the reader and can be used to extend the reader.
	 */
	plugins: LibreReaderPlugin[];
};

export type ReaderProviders = {
	shortcuts?: ShortcutsProvider;
	interfaceControls?: InterfaceControlsProvider;
};

type ReaderEventListenerArg = string | number | boolean | Date | RegExp | Record<string, unknown>;

type ReaderEventListener = (...args: ReaderEventListenerArg[]) => void;

const defaults = (): ReaderOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	highlightMode: 'single',
	spawnCheckpointAt: 0,
	hooks: {},
	plugins: [],
});

export class Reader {
	nodes = signal<LibreReaderNode[]>([]);
	options = signal<ReaderOptions>(defaults());
	providers: ReaderProviders = {};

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

	#events = new Map<string, ReaderEventListener[]>();

	//#region Getters & Setters
	get plugins() {
		return Object.freeze(this.options.value.plugins ?? []);
	}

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
	//#endregion

	constructor(
		nodes: LibreReaderNode[],
		options?: Partial<ReaderOptions>,
		providers: ((reader: Reader) => void)[] = [],
	) {
		this.nodes.value = nodes;
		this.options.value = deepmerge(this.options.value, options ?? {});
		this.#checkpoint.value = this.options.value.spawnCheckpointAt;

		for (const addProvider of providers) {
			addProvider(this);
		}

		for (const plugin of this.options.value.plugins ?? []) {
			plugin.setup(this);
		}

		effect(() => {
			if (this.#isFinished.value) {
				this.options.value.hooks.onFinish?.(this);
			}
		});

		this.options.value.hooks.onInit?.(this);
	}

	//#region Event Listeners
	on(eventName: string, listener: ReaderEventListener) {
		if (!this.#events.has(eventName)) {
			this.#events.set(eventName, []);
		}

		this.#events.get(eventName)?.push(listener);
	}

	off(eventName: string, listener: ReaderEventListener) {
		if (this.#events.has(eventName)) {
			const listeners = this.#events.get(eventName);
			this.#events.set(eventName, listeners?.filter((l) => l !== listener) ?? []);
		}
	}

	emit(eventName: string, ...args: ReaderEventListenerArg[]) {
		const listeners = this.#events.get(eventName) ?? [];

		for (const emitToListener of listeners) {
			emitToListener(...args);
		}
	}
	//#endregion

	//#region Plugin
	registerPlugin(plugin: LibreReaderPlugin) {
		this.options.value.plugins.push(plugin);
		plugin.setup(this);
	}

	unregisterPlugin(plugin: LibreReaderPlugin) {
		this.options.value.plugins = this.options.value.plugins.filter((p) => p !== plugin);
		plugin.teardown?.(this);
	}
	//#endregion

	play() {
		// biome-ignore lint/suspicious/noAsyncPromiseExecutor: <explanation>
		return new Promise<void>(async (resolve) => {
			if (this.#isPlaying.value) {
				// Prevent calling this function multiple times
				return resolve();
			}

			this.options.value.hooks.onPlay?.(this);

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
						this.options.value.hooks.onRepeat?.(this);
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

		this.options.value.hooks.onPause?.(this);
	}

	goToStart() {
		this.#isPlaying.value = false;
		this.#isFinished.value = false;
		this.#checkpoint.value = 0;

		this.options.value.hooks.onGoToStart?.(this);
	}

	goToEnd() {
		this.#isPlaying.value = false;
		this.#isFinished.value = true;
		this.#checkpoint.value = this.nodes.value.length - 1;

		this.options.value.hooks.onGoToEnd?.(this);
	}

	prev(): LibreReaderNode | undefined {
		if (this.#checkpoint.value - this.options.value.wordsPerCycle < 0) {
			return undefined;
		}

		this.#checkpoint.value -= this.options.value.wordsPerCycle;

		this.options.value.hooks.onPrev?.(this);

		return this.nodes.value[this.#checkpoint.value];
	}

	next(): LibreReaderNode | undefined {
		if (this.#checkpoint.value + this.options.value.wordsPerCycle > this.nodes.value.length - 1) {
			return undefined;
		}

		this.#checkpoint.value += this.options.value.wordsPerCycle;

		this.options.value.hooks.onNext?.(this);

		return this.nodes.value[this.#checkpoint.value];
	}

	//#region Toggles
	togglePlay() {
		if (this.#isPlaying.value && !this.#isFinished.value) {
			this.pause();
		} else {
			this.play();
		}

		this.options.value.hooks.onTogglePlay?.(this);
	}

	toggleRepeat() {
		this.#isRepeating.value = !this.#isRepeating.value;

		this.options.value.hooks.onToggleRepeat?.(this);
	}
	//#endregion
}
