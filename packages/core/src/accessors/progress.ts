import type { LibreReader } from '../reader.ts';

/**
 * Calculates the reader progress based on the current checkpoint and total nodes.
 *
 * @param reader The LibreReader instance.
 * @return The current reader progress as a percentage.
 */
export function progress({ ctx }: LibreReader) {
	const { checkpoint } = ctx.snapshot;
	const totalNodes = ctx.nodesList.size;
	if (totalNodes === 0) {
		return 0;
	}

	return (checkpoint / (totalNodes - 1)) * 100;
}
