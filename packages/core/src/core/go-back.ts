import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoBackwardFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint backwards by the configured number of words per cycle.
	 */
	return (): LibreReaderNode | undefined => {
		const { context, wpc } = reader;

		if (context.nodesList.size === 0 || wpc < 0) {
			return;
		}

		context.update((state) => ({
			...state,
			checkpoint: Math.max(context.snapshot.checkpoint - wpc, 0),
		}));

		return context.nodesList.get(context.snapshot.checkpoint);
	};
};
