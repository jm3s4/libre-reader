import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function pauseFactory(dependencies: ILibreReaderNavigationDependencies): ILibreReaderNavigation['pause'] {
	return async () => {
		const { context, hooks } = dependencies;

		await context.update(() => ({ isPlaying: false }));

		hooks.emit('navigation:pause');
	};
}
