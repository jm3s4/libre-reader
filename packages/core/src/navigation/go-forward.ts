import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goForwardFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goForward'] {
	return async () => {
		const { context, hooks } = dependencies;

		if (context.nodesList.size === 0) {
			return;
		}

		await context.update(() => ({
			checkpoint: Math.min(context.state.checkpoint + context.wordsPerCycle, context.nodesList.size - 1),
		}));

		hooks.emit('navigation:goForward');

		return Promise.resolve(context.nodesList.get(context.state.checkpoint));
	};
}
