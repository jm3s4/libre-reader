import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';
import type { LibreReaderNode } from '../node.ts';
import { type LibreReaderTimer, libreReaderTimer } from '../timer.ts';
import { goForwardFactory } from './go-forward.ts';

type PlayNextOptions = {
	skipTimer?: boolean;
};

export type PlayOptions = {
	timer?: LibreReaderTimer;
};

export function playFactory(dependencies: ILibreReaderNavigationDependencies): ILibreReaderNavigation['play'] {
	const { hooks } = dependencies;

	const goForward = goForwardFactory(dependencies);

	/**
	 * Play the next node in the reader and return whether the reader has reached the end or not.
	 *
	 * @param reader The reader to play next
	 * @param timer The LibreReader timer for playing the next node
	 * @return Indicates whether the reader has finished playing
	 */
	async function playNext(timer: LibreReaderTimer, options: PlayNextOptions): Promise<LibreReaderNode | undefined> {
		const { context, timerMutations } = dependencies;

		if (!options.skipTimer) {
			try {
				await timer({ context, timerMutations });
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

			hooks.emit('play:finish');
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
	return async ({ timer = libreReaderTimer }: PlayOptions = {}) => {
		const { context } = dependencies;

		if (context.state.isPlaying) {
			return Promise.resolve();
		}

		let skipTimer = context.state.checkpoint === 0 || !context.state.isFinished;

		context.update((state) => ({
			isFinished: false,
			isPlaying: true,
			checkpoint: state.isFinished ? 0 : state.checkpoint,
		}));

		hooks.emit('play:start');

		let next: LibreReaderNode | undefined;

		do {
			next = await playNext(timer, { skipTimer });
			next && hooks.emit('play:nextIteration', next);
			skipTimer = false;
		} while (next && context.state.isPlaying);

		hooks.emit('play:finish');
	};
}
