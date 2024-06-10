/**
 * Dispatched when the previous read node has been spawned.
 */
export function createPrevEvent() {
	return new CustomEvent('prev');
}
