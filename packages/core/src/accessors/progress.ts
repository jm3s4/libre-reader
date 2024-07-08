import type { LibreReader } from '../reader.ts';

/**
 * Calculates the reader progress based on the current checkpoint and total nodes.
 *
 * @param reader The LibreReader instance.
 * @return The current reader progress as a percentage.
 */
export function progress({ context }: LibreReader) {
	const { checkpoint } = context.snapshot;
	const totalNodes = context.nodesList.size;
	if (totalNodes === 0) {
		return 0;
	}

	return (checkpoint / (totalNodes - 1)) * 100;
}
