import type { LibreReader } from '../reader';

/**
 * Gets the current `LibreReaderNode` at the current checkpoint.
 *
 * @param reader The LibreReader instance.
 * @return The current `LibreReaderNode`.
 */
export function currentNode({ context }: LibreReader) {
	return context.nodesList.get(context.snapshot.checkpoint);
}
