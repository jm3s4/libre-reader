/**
 * Dispatched when the reader has started a repeation iteration having the repeat toggle on.
 */
export function createToggleRepeatEvent() {
	return new CustomEvent('toggleRepeat');
}
