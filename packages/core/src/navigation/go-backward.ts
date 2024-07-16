import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goBackwardFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goBackward'] {
	return async () => {
		const { context, hooks } = dependencies;

		if (context.nodesList.size === 0 || context.wordsPerCycle < 0) {
			return;
		}

		await context.update((state) => ({
			...state,
			checkpoint: Math.max(context.state.checkpoint - context.wordsPerCycle, 0),
		}));

		hooks.emit('navigation:goBackward');

		return Promise.resolve(context.nodesList.get(context.state.checkpoint));
	};
}
