import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoToStartFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint to the start.
	 */
	return (): LibreReaderNode | undefined => {
		const { ctx } = reader;

		if (ctx.state.nodesList.size === 0) {
			return;
		}

		ctx.update((state) => ({
			...state,
			checkpoint: 0,
		}));

		return ctx.state.nodesList.get(ctx.state.checkpoint);
	};
};
