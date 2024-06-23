import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';
import { type LibreReaderTimer, defaultLibreReaderTimer } from '../timer.ts';
import { defineGoNextFunction } from './goNext.ts';

export type PlayHooks = {
	/**
	 * Called when the reader starts playing.
	 */
	onPlayStart?: () => void;

	/**
	 * Called after each play iteration of the reader. It does not include the first node.
	 */
	onPlayIteration?: (node: LibreReaderNode) => void;

	/**
	 * Called when the reader ends playing.
	 */
	onPlayEnd?: () => void;
};

export type PlayOptions = {
	timer?: LibreReaderTimer;
} & PlayHooks;

export const definePlayFunction = (reader: LibreReader) => {
	const goNext = defineGoNextFunction(reader);

	/**
	 * Play the next node in the reader and return whether the reader has reached the end or not.
	 *
	 * @param reader The reader to play next
	 * @param timer The LibreReader timer for playing the next node
	 * @return Indicates whether the reader has finished playing
	 */
	async function playNext(timer: LibreReaderTimer): Promise<LibreReaderNode | undefined> {
		const { ctx } = reader;

		await timer({
			wpm: ctx.wpm,
			wpc: ctx.wpc,
		});

		if (!ctx.state.isPlaying) {
			return;
		}

		const next = goNext();

		if (next?.id === ctx.lastNode?.id) {
			ctx.update((state) => ({
				...state,
				isFinished: true,
				isPlaying: false,
			}));
			return next;
		}

		return next;
	}

	/**
	 * Plays the reader in a loop until it reaches the end of the text nodes
	 * @param options.timer {@link PlayOptions.timer}
	 * @param options.onPlayStart {@link PlayHooks.onPlayStart}
	 * @param options.onPlayIteration {@link PlayHooks.onPlayIteration}
	 * @param options.onPlayEnd {@link PlayHooks.onPlayEnd}
	 * @returns An empty promise that resolves when the reader has reached the end
	 */
	return async ({
		timer = defaultLibreReaderTimer,
		onPlayStart,
		onPlayIteration,
		onPlayEnd,
	}: PlayOptions = {}): Promise<void> => {
		const { ctx } = reader;

		if (ctx.state.isPlaying) {
			return;
		}

		ctx.update((state) => ({
			...state,
			isFinished: false,
			isPlaying: true,
			checkpoint: state.isFinished ? 0 : state.checkpoint,
		}));

		onPlayStart?.();

		let next: LibreReaderNode | undefined;

		do {
			next = await playNext(timer);
			if (next) {
				onPlayIteration?.(next);
			}
		} while (next && ctx.state.isPlaying);

		onPlayEnd?.();
	};
};
