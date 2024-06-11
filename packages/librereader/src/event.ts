export class LibreReaderEventTarget extends EventTarget {
	constructor() {
		super();

		this.addEventListener = this.addEventListener.bind(this);
		this.removeEventListener = this.removeEventListener.bind(this);
		this.dispatchEvent = this.dispatchEvent.bind(this);
	}
}

/**
 * Wrapper for plugins to dispatch events
 *
 * @remarks
 * - The event name is prefixed with `plugin:${name}` to avoid name collisions and
 * provide namespace categorization. It is advisable (but not required) to use this prefix for custom plugins.
 */
export function createPluginEvent<T = unknown>(name: string, eventInitDict?: CustomEventInit<T | undefined>) {
	return new CustomEvent(`plugin:${name}`, eventInitDict);
}
