import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoNextFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint forward by the configured number of words per cycle.
	 */
	return (): LibreReaderNode | undefined => {
		const { ctx, wpc } = reader;

		if (ctx.state.nodesList.size === 0) {
			return;
		}

		ctx.update((state) => ({
			...state,
			checkpoint: Math.min(ctx.state.checkpoint + wpc, ctx.state.nodesList.size - 1),
		}));

		return ctx.state.nodesList.get(ctx.state.checkpoint);
	};
};
