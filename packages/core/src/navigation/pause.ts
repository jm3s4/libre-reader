import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function pauseFactory(dependencies: ILibreReaderNavigationDependencies): ILibreReaderNavigation['pause'] {
	return () => {
		const { context } = dependencies;

		context.update(() => ({ isPlaying: false }));
	};
}
