import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

export type CurrentChunksOptions = {
	fromCheckpoint?: number;
};

export type PrecedingChunksOptions = {
	fromCheckpoint?: number;
	size?: number;
};

export type FollowingChunksOptions = {
	fromCheckpoint?: number;
	size?: number;
};

/**
 * Retrieves the current relative chunks of LibreReaderNodes based on the given LibreReader context and words per cycle (wpc) value.
 *
 * @param reader The LibreReader instance.
 * @return An array of `LibreReaderNode` chunks relative to the current checkpoint.
 */
export function currentChunks({ context, wpc }: LibreReader, options?: CurrentChunksOptions): LibreReaderNode[] {
	const checkpoint = options?.fromCheckpoint ?? context.snapshot.checkpoint;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > context.nodesList.size - 1) {
		checkpointLookup = context.nodesList.size - 1;
	}

	const nodes: LibreReaderNode[] = [];

	for (let i = 0; i < wpc; i++) {
		const node = context.nodesList.get(checkpointLookup + i);
		if (!node) {
			break;
		}

		nodes.push(node);
	}

	return nodes;
}

/**
 * Retrieves the preceding chunks of LibreReaderNodes based on the given LibreReader context.
 *
 * @param reader The LibreReader instance.
 * @param options The options for the preceding chunks.
 * @return An array of `LibreReaderNode` chunks preceding the current checkpoint.
 */
export function precedingChunks({ context }: LibreReader, options?: PrecedingChunksOptions): LibreReaderNode[] {
	const checkpoint = options?.fromCheckpoint ?? context.snapshot.checkpoint;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > context.nodesList.size - 1) {
		checkpointLookup = context.nodesList.size - 1;
	}

	const precedingNodes: LibreReaderNode[] = [];

	for (let i = 1; i <= (options?.size ?? 0); i++) {
		const node = context.nodesList.get(checkpointLookup - i);
		if (!node) {
			break;
		}

		precedingNodes.unshift(node);
	}

	return precedingNodes;
}

/**
 * Retrieves the following chunks of LibreReaderNodes based on the given LibreReader context.
 *
 * @param reader The LibreReader instance.
 * @param options The options for the following chunks.
 * @return An array of `LibreReaderNode` chunks following the current checkpoint.
 */
export function followingChunks({ context, wpc }: LibreReader, options?: FollowingChunksOptions): LibreReaderNode[] {
	const checkpoint = options?.fromCheckpoint ?? context.snapshot.checkpoint;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > context.nodesList.size - 1) {
		checkpointLookup = context.nodesList.size - 1;
	}

	const followingNodes: LibreReaderNode[] = [];

	for (let i = wpc; i <= (options?.size ?? 0); i++) {
		const node = context.nodesList.get(checkpointLookup + i);
		if (!node) {
			break;
		}

		followingNodes.push(node);
	}

	return followingNodes;
}
