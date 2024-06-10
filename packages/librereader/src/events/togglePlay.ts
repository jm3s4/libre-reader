/**
 * Dispatched when the reader has toggled the play state.
 */
export function createTogglePlayEvent() {
	return new CustomEvent('togglePlay');
}
