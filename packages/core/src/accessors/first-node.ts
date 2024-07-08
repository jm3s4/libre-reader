import type { LibreReader } from '../reader.ts';

/**
 * Gets the first `LibreReaderNode`.
 *
 * @param reader The LibreReader instance.
 * @return The first `LibreReaderNode`.
 */
export function firstNode({ context }: LibreReader) {
	return context.nodesList.get(0);
}
