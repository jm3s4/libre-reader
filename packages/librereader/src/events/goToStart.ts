/**
 * Dispatched when the reader has gone to the start of the text.
 */
export function createGoToStartEvent() {
	return new CustomEvent('goToStart');
}
