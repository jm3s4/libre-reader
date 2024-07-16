import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';
import type { LibreReaderNode } from '../node.ts';

export function goToStartFactory(
	dependencies: ILibreReaderNavigationDependencies,
): ILibreReaderNavigation['goToStart'] {
	return (): LibreReaderNode | undefined => {
		const { context } = dependencies;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: 0 }));
	};
}
