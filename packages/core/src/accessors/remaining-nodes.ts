import type { LibreReader } from '../reader.ts';

/**
 * Gets the number of nodes remaining to be read based on the current checkpoint.
 *
 * @param reader The LibreReader instance.
 * @return The number of nodes remaining to be read.
 */
export function remainingNodes({ context }: LibreReader) {
	const { checkpoint } = context.snapshot;
	const totalNodes = context.nodesList.size;
	return totalNodes - checkpoint;
}
