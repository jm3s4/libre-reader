import type { LibreReaderNode } from '../node.ts';
import type { LibreReader } from '../reader.ts';

/**
 * Retrieves the current relative chunks of LibreReaderNodes based on the given LibreReader context and words per cycle (wpc) value.
 *
 * @param reader The LibreReader instance.
 * @return An array of `LibreReaderNode` chunks relative to the current checkpoint.
 */
export function currentChunks({ ctx, wpc }: LibreReader): LibreReaderNode[] {
	const { checkpoint } = ctx.snapshot;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > ctx.nodesList.size - 1) {
		checkpointLookup = ctx.nodesList.size - 1;
	}

	const nodes: LibreReaderNode[] = [];

	for (let i = 0; i < wpc; i++) {
		const node = ctx.nodesList.get(checkpointLookup + i);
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
 * @return An array of `LibreReaderNode` chunks preceding the current checkpoint.
 */
export function precedingChunks({ ctx }: LibreReader, options = { size: 10 }): LibreReaderNode[] {
	const { checkpoint } = ctx.snapshot;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > ctx.nodesList.size - 1) {
		checkpointLookup = ctx.nodesList.size - 1;
	}

	const precedingNodes: LibreReaderNode[] = [];

	for (let i = 1; i <= (options.size ?? 0); i++) {
		const node = ctx.nodesList.get(checkpointLookup - i);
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
 * @return An array of `LibreReaderNode` chunks following the current checkpoint.
 */
export function followingChunks({ ctx }: LibreReader, options = { size: 10 }): LibreReaderNode[] {
	const { checkpoint } = ctx.snapshot;

	let checkpointLookup = checkpoint;

	if (checkpoint < 0) {
		checkpointLookup = 0;
	} else if (checkpoint > ctx.nodesList.size - 1) {
		checkpointLookup = ctx.nodesList.size - 1;
	}

	const followingNodes: LibreReaderNode[] = [];

	for (let i = 1; i <= (options.size ?? 0); i++) {
		const node = ctx.nodesList.get(checkpointLookup + i);
		if (!node) {
			break;
		}

		followingNodes.push(node);
	}

	return followingNodes;
}
