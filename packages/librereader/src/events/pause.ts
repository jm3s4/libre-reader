/**
 * Dispatched when the reader has paused the reading.
 */
export function createPauseEvent() {
	return new CustomEvent('pause');
}
