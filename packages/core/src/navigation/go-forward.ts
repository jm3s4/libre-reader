import { WPC_ID } from '../constants.ts';
import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';

export function goForwardFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goForward'] {
	return () => {
		const { context, settings } = dependencies;

		const wpc = settings.getEntryValue<number>(WPC_ID);

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: Math.min(context.state.checkpoint + wpc, context.nodesList.size - 1) }));

		return context.nodesList.get(context.state.checkpoint);
	};
}
