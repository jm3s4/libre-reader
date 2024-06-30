import type { LibreReader } from '../reader';

/**
 * Calculates the reader progress based on the current checkpoint and total nodes.
 *
 * @param reader The LibreReader instance.
 * @return The current reader progress as a percentage.
 */
export function progress({ ctx }: LibreReader) {
	const { checkpoint } = ctx.snapshot;
	const totalNodes = ctx.nodesList.size;
	return (checkpoint / totalNodes) * 100;
}
