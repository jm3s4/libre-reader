import type { LibreReader } from '../reader';

/**
 * Gets the first `LibreReaderNode`.
 *
 * @param reader The LibreReader instance.
 * @return The first `LibreReaderNode`.
 */
export function firstNode({ ctx }: LibreReader) {
	return ctx.nodesList.get(0);
}
