import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';
import { type LibreReaderTimer, libreReaderTimer } from '../timer.ts';
import { defineGoNextFunction } from './go-next.ts';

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

type PlayNextOptions = {
	skipTimer?: boolean;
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
	async function playNext(timer: LibreReaderTimer, options: PlayNextOptions): Promise<LibreReaderNode | undefined> {
		const { ctx, lastNode } = reader;

		if (!options.skipTimer) {
			await timer({ reader });
		}

		if (!(ctx.state.isPlaying || ctx.state.isFinished)) {
			// If the reader was paused during the timer's sleep interval, we don't want to show the next node.
			return;
		}

		const next = goNext();

		if (next?.id === lastNode?.id) {
			ctx.update((state) => ({
				...state,
				isFinished: true,
				isPlaying: false,
			}));

			reader.eventManager.emit('finish');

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
		timer = libreReaderTimer,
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
		let skipTimer = true;

		do {
			next = await playNext(timer, { skipTimer });
			if (next) {
				onPlayIteration?.(next);
			}
			skipTimer = false;
		} while (next && ctx.state.isPlaying);

		onPlayEnd?.();
	};
};
