export type StateChangeEventDetail = {
	property: string | symbol;
	oldValue: unknown;
	value: unknown;
};

/**
 * Dispatched when the proxied reader state has changed
 */
export function createStateChangeEvent(detail: StateChangeEventDetail) {
	return new CustomEvent('stateChange', { detail });
}
