import type { ILibreReaderNavigation, ILibreReaderNavigationDependencies } from '../navigation.ts';
import type { LibreReaderNode } from '../node.ts';

export function goToEndFactory(dependencies: ILibreReaderNavigationDependencies): ILibreReaderNavigation['goToEnd'] {
	return (): LibreReaderNode | undefined => {
		const { context } = dependencies;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: context.nodesList.size - 1 }));
	};
}
