import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoToStartFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint to the start.
	 */
	return (): LibreReaderNode | undefined => {
		const { context } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: 0 }));

		return context.nodesList.get(context.snapshot.checkpoint);
	};
};
