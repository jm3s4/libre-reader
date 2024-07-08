import type { LibreReader } from '../reader.ts';
import { remainingNodes } from './remaining-nodes.ts';

/**
 * Calculates the reader reading time based on the current checkpoint and total nodes.
 *
 * @param reader The LibreReader instance.
 * @return The current reader reading time in minutes.
 */
export function readingTimeInMinutes(reader: LibreReader) {
	const nodes = remainingNodes(reader);
	return Math.ceil(nodes / reader.wpm);
}
