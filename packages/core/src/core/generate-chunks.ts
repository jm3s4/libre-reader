import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export const defineGenerateChunksFunction = (reader: LibreReader) => {
	return (checkpoint: number): LibreReaderNode[] => {
		const { ctx, wpc } = reader;

		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > ctx.nodesList.size - 1) {
			checkpointLookup = ctx.nodesList.size - 1;
		}

		const nodes: LibreReaderNode[] = [];

		for (let i = 0; i < wpc; i++) {
			const node = ctx.nodesList.get(checkpointLookup + i);
			node && nodes.push(node);
		}

		return nodes;
	};
};
