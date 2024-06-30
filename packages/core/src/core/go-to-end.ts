import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGoToEndFunction = (reader: LibreReader) => {
	/**
	 * Moves the reader checkpoint to the end.
	 */
	return (): LibreReaderNode | undefined => {
		const { ctx } = reader;

		if (ctx.nodesList.size === 0) {
			return;
		}

		ctx.update((state) => ({
			...state,
			checkpoint: ctx.nodesList.size - 1,
		}));

		return ctx.nodesList.get(ctx.snapshot.checkpoint);
	};
};
