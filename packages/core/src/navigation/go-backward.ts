import { WPC_ID } from '../constants.ts';
import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goBackwardFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goBackward'] {
	return () => {
		const { context, settings } = dependencies;

		const wpc = settings.getEntryValue<number>(WPC_ID);

		if (context.nodesList.size === 0 || wpc < 0) {
			return;
		}

		context.update((state) => ({
			...state,
			checkpoint: Math.max(context.state.checkpoint - wpc, 0),
		}));

		return context.nodesList.get(context.state.checkpoint);
	};
}
