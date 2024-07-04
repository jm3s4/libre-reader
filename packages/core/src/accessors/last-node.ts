import type { LibreReader } from '../reader.ts';

/**
 * Gets the last `LibreReaderNode`.
 *
 * @param reader The LibreReader instance.
 * @return The last `LibreReaderNode`.
 */
export function lastNode({ ctx }: LibreReader) {
	return ctx.nodesList.get(ctx.nodesList.size - 1);
}
