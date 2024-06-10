/**
 * Dispatched when the reader has started a repeation iteration having the repeat toggle on.
 */
export function createRepeatEvent() {
	return new CustomEvent('repeat');
}
