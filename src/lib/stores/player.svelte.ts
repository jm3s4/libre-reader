import { browser } from '$app/environment';
import { sleep } from '$lib/sleep';
import type { TextNode } from '$lib/types';
import confetti from 'canvas-confetti';
import deepmerge from 'deepmerge';
import { toast } from 'svelte-sonner';

type Hooks = {
	/**
	 * Called when the player store has been initialized.
	 */
	onInit?: () => void;

	/**
	 * Called when the player has started or resumed the reading.
	 */
	onPlay?: () => void;

	/**
	 * Called when the player has reached the end of the text.
	 */
	onFinish?: () => void;

	/**
	 * Called when the next reading node has been spawned.
	 */
	onNext?: () => void;

	/**
	 * Called when the previous reading node has been spawned.
	 */
	onPrev?: () => void;

	/**
	 * Called when the player has paused the reading.
	 */
	onPause?: () => void;

	/**
	 * Called when the player has started a repeation iteration having the repeat toggle on.
	 */
	onRepeat?: () => void;

	/**
	 * Called when the player has reset the reading to the beginning.
	 */
	onReset?: () => void;

	/**
	 * Called when the player has toggled the repeat mode.
	 */
	onToggleRepeat?: () => void;

	/**
	 * Called when the player has toggled the zen mode.
	 */
	onToggleZenMode?: () => void;
};

type PlayerStoreOptions = {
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

const defaults = (): PlayerStoreOptions => ({
	wordsPerMinute: 300,
	wordsPerCycle: 1,
	highlightMode: 'single',
	spawnCheckpointAt: 0,
});

export class PlayerStore {
	nodes = $state<TextNode[]>([]);
	options = $state<PlayerStoreOptions>(defaults());
	hooks = $state<Hooks>({});

	// State
	checkpoint = $state<number>(0);
	isPlaying = $state<boolean>(false);
	isFinished = $state<boolean>(false);
	currentValue = $derived(
		this.nodes
			.slice(this.checkpoint, this.checkpoint + this.options.wordsPerCycle)
			.filter(Boolean)
			.map((node) => node.value)
			.join(' '),
	);

	// Toggles
	isRepeating = $state<boolean>(false);
	isZenMode = $state<boolean>(false);

	#zenModeElement = $state<HTMLElement | undefined>();

	set zenModeElement(element: HTMLElement | undefined) {
		this.#zenModeElement = element;
	}

	get zenModeElement() {
		return this.#zenModeElement;
	}

	get estimatedReadingTime() {
		return ((this.nodes.length + 1) / (this.options.wordsPerMinute * this.options.wordsPerCycle)).toFixed(2);
	}

	constructor(nodes: TextNode[], options?: Partial<PlayerStoreOptions>, hooks?: Hooks) {
		this.nodes = nodes;

		if (options) {
			this.options = deepmerge(defaults(), options ?? {});
		}

		if (hooks) {
			this.hooks = hooks;
		}

		this.checkpoint = this.options.spawnCheckpointAt;

		$effect(() => {
			if (this.isFinished) {
				this.hooks.onFinish?.();

				toast.success('Finished!', {
					description: 'You have reached the end of the text.',
				});

				confetti({
					particleCount: 100,
					scalar: 1.2,
					spread: 360,
					origin: { y: 0 },
				});
			}
		});

		$effect(() => {
			if (!browser) {
				return;
			}

			if (this.isZenMode) {
				(this.#zenModeElement || document.body).requestFullscreen();
			} else if (document.fullscreenElement && document.fullscreenElement) {
				document.exitFullscreen();
			}
		});

		this.hooks.onInit?.();
	}

	async play() {
		this.hooks.onPlay?.();

		if (this.isFinished) {
			this.checkpoint = -1;
		}

		this.isPlaying = true;
		this.isFinished = false;

		while (this.isPlaying) {
			const node = this.next();
			if (!node) {
				if (this.isRepeating) {
					this.checkpoint = -1;
					continue;
				}

				this.isPlaying = false;
				this.isFinished = true;
				break;
			}

			await sleep((60 / this.options.wordsPerMinute) * 1000 * this.options.wordsPerCycle);
		}
	}

	pause() {
		this.isPlaying = false;

		this.hooks.onPause?.();
	}

	restart() {
		this.isPlaying = false;
		this.isFinished = false;
		this.checkpoint = 0;

		this.hooks.onReset?.();
	}

	prev(): TextNode | undefined {
		if (this.checkpoint - this.options.wordsPerCycle < 0) {
			return undefined;
		}

		this.checkpoint -= this.options.wordsPerCycle;

		this.hooks.onPrev?.();

		return this.nodes[this.checkpoint];
	}

	next(): TextNode | undefined {
		if (this.checkpoint + this.options.wordsPerCycle > this.nodes.length - 1) {
			return undefined;
		}

		this.checkpoint += this.options.wordsPerCycle;

		this.hooks.onNext?.();

		return this.nodes[this.checkpoint];
	}

	toggleRepeat() {
		this.isRepeating = !this.isRepeating;

		this.hooks.onToggleRepeat?.();
	}

	toggleZenMode() {
		this.isZenMode = !this.isZenMode;

		this.hooks.onToggleZenMode?.();
	}
}
