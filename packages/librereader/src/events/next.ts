/**
 * Dispatched when the next read node has been spawned.
 */
export function createNextEvent() {
	return new CustomEvent('next');
}
