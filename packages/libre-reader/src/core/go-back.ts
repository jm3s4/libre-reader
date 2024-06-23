import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoBackFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint backwards by the configured number of words per cycle.
	 */
	return (): LibreReaderNode | undefined => {
		const { ctx, wpc } = reader;

		if (ctx.state.nodesList.size === 0 || wpc < 0) {
			return;
		}

		ctx.update((state) => ({
			...state,
			checkpoint: Math.max(ctx.state.checkpoint - wpc, 0),
		}));

		return ctx.state.nodesList.get(ctx.state.checkpoint);
	};
};
