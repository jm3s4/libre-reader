import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoToEndFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint to the end.
	 */
	return (): LibreReaderNode | undefined => {
		const { context } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: context.nodesList.size - 1 }));

		return context.nodesList.get(context.snapshot.checkpoint);
	};
};
