import type { LibreReader } from '../reader.ts';

/**
 * Gets the last `LibreReaderNode`.
 *
 * @param reader The LibreReader instance.
 * @return The last `LibreReaderNode`.
 */
export function lastNode({ context }: LibreReader) {
	return context.nodesList.get(context.nodesList.size - 1);
}
