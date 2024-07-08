import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoForwardFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint forward by the configured number of words per cycle.
	 */
	return (): LibreReaderNode | undefined => {
		const { context, wpc } = reader;

		if (context.nodesList.size === 0) {
			return;
		}

		context.update(() => ({ checkpoint: Math.min(context.snapshot.checkpoint + wpc, context.nodesList.size - 1) }));

		return context.nodesList.get(context.snapshot.checkpoint);
	};
};
