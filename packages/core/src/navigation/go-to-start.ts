import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goToStartFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goToStart'] {
	return async () => {
		const { context, hooks } = dependencies;

		if (context.nodesList.size === 0) {
			return;
		}

		await context.update(() => ({ checkpoint: 0 }));

		hooks.emit('navigation:goToStart');
	};
}
