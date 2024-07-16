import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goToEndFactory(dependencies: ILibreReaderNavigationDependencies): ILibreReaderNavigation['goToEnd'] {
	return async () => {
		const { context, hooks } = dependencies;

		if (context.nodesList.size === 0) {
			return;
		}

		await context.update(() => ({ checkpoint: context.nodesList.size - 1 }));

		hooks.emit('navigation:goToEnd');
	};
}
