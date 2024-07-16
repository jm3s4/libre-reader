import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';
import { pauseFactory } from './pause.ts';
import { playFactory } from './play.ts';

export function togglePlayFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['togglePlay'] {
	const play = playFactory(dependencies);
	const pause = pauseFactory(dependencies);

	return () => {
		const { context } = dependencies;
		context.state.isPlaying ? pause() : play();
	};
}
