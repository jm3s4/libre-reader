import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';
import { type LibreReaderTimer, libreReaderTimer } from '../timer.ts';
import { goForwardFactory } from './go-forward.ts';

type PlayNextOptions = {
	skipTimer?: boolean;
};

export type PlayOptions = {
	timer?: LibreReaderTimer;
};

export function playFactory(reader: LibreReader) {
	const goForward = goForwardFactory(reader);

	/**
	 * Play the next node in the reader and return whether the reader has reached the end or not.
	 *
	 * @param reader The reader to play next
	 * @param timer The LibreReader timer for playing the next node
	 * @return Indicates whether the reader has finished playing
	 */
	async function playNext(timer: LibreReaderTimer, options: PlayNextOptions): Promise<LibreReaderNode | undefined> {
		const { context } = reader;

		if (!options.skipTimer) {
			try {
				await timer(reader);
			} catch (error) {
				context.update(() => ({ isPlaying: false }));
				throw new Error('Timer failed to execute', { cause: error });
			}
		}

		if (!(context.state.isPlaying || context.state.isFinished)) {
			// If the reader was paused during the timer's wait time, we don't want to show the next node.
			return undefined;
		}

		const next = goForward();

		if (next?.id === context.lastNode?.id) {
			context.update(() => ({
				isFinished: true,
				isPlaying: false,
			}));
		}

		return next;
	}

	/**
	 * Plays the reader in a loop until it reaches the end of the text nodes
	 * @param options.timer {@link PlayOptions.timer}
	 * @param options.onPlayStart {@link Playevents.onPlayStart}
	 * @param options.onPlayIteration {@link Playevents.onPlayIteration}
	 * @param options.onPlayEnd {@link Playevents.onPlayEnd}
	 * @returns An empty promise that resolves when the reader has reached the end
	 */
	return async ({ timer = libreReaderTimer }: PlayOptions = {}) => {
		const { context, events } = reader;

		if (context.state.isPlaying) {
			return false;
		}

		let skipTimer = context.state.checkpoint === 0 || !context.state.isFinished;

		context.update((state) => ({
			isFinished: false,
			isPlaying: true,
			checkpoint: state.isFinished ? 0 : state.checkpoint,
		}));

		events.emit('navigation:play:start');

		let next: LibreReaderNode | undefined;

		do {
			next = await playNext(timer, { skipTimer });
			next && events.emit('navigation:play:iteration', next);
			skipTimer = false;
		} while (next && context.state.isPlaying);

		events.emit('navigation:play:finish');

		return true;
	};
}
