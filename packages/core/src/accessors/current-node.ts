import type { LibreReader } from '../reader';

/**
 * Gets the current `LibreReaderNode` at the current checkpoint.
 *
 * @param reader The LibreReader instance.
 * @return The current `LibreReaderNode`.
 */
export function currentNode({ ctx }: LibreReader) {
	return ctx.nodesList.get(ctx.snapshot.checkpoint);
}
