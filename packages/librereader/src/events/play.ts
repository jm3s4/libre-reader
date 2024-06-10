/**
 * Dispatched when the reader has started or resumed the reading.
 */
export function createPlayEvent() {
	return new CustomEvent('play');
}
