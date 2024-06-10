/**
 * Dispatched when the reader has gone to the end of the text.
 */
export function createGoToEndEvent() {
	return new CustomEvent('goToEnd');
}
