/**
 * Dispatched when the reader has reached the end of the text.
 */
export function createFinishEvent() {
	return new CustomEvent('finish');
}
