import type { LibreReader } from '../reader';

/**
 * Gets the number of nodes remaining to be read based on the current checkpoint.
 *
 * @param reader The LibreReader instance.
 * @return The number of nodes remaining to be read.
 */
export function remainingNodes({ ctx }: LibreReader) {
	const { checkpoint } = ctx.snapshot;
	const totalNodes = ctx.nodesList.size;
	return totalNodes - checkpoint;
}
