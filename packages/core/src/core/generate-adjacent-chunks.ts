import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export type GenerateAdjacentChunksOptions = {
	precedingNodesSize?: number;
	followingNodesSize?: number;
};

export type GenerateAdjacentChunksResult = {
	precedingNodes: LibreReaderNode[];
	followingNodes: LibreReaderNode[];
};

const defaults = (): GenerateAdjacentChunksOptions => ({
	precedingNodesSize: 10,
	followingNodesSize: 10,
});

export const defineGenerateAdjacentChunksFunction = (reader: LibreReader) => {
	return (checkpoint: number, options: GenerateAdjacentChunksOptions = defaults()): GenerateAdjacentChunksResult => {
		const { ctx } = reader;

		let checkpointLookup = checkpoint;

		if (checkpoint < 0) {
			checkpointLookup = 0;
		} else if (checkpoint > ctx.nodesList.size - 1) {
			checkpointLookup = ctx.nodesList.size - 1;
		}

		const precedingNodes: LibreReaderNode[] = [];
		const followingNodes: LibreReaderNode[] = [];

		for (let i = 1; i <= (options.precedingNodesSize ?? 0); i++) {
			const node = ctx.nodesList.get(checkpointLookup - i);
			node && precedingNodes.unshift(node);
		}

		for (let i = 1; i <= (options.followingNodesSize ?? 0); i++) {
			const node = ctx.nodesList.get(checkpointLookup + i);
			node && followingNodes.push(node);
		}

		return { precedingNodes, followingNodes };
	};
};
