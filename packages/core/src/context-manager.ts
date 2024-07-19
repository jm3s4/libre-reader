export class ContextManager {
	static #instance: ContextManager;
	#context = new Map<string, unknown>();

	static getInstance(): ContextManager {
		if (!ContextManager.#instance) {
			ContextManager.#instance = new ContextManager();
		}
		return ContextManager.#instance;
	}

	private constructor() {}

	setContext<T = unknown>(key: string, value: T) {
		this.#context.set(key, value);
	}

	getContext<T = unknown>(key: string) {
		return this.#context.get(key) as T;
	}
}

export const setContext = <T = unknown>(key: string, value: T): void => {
	ContextManager.getInstance().setContext(key, value);
};

export const getContext = <T = unknown>(key: string): T => {
	return ContextManager.getInstance().getContext(key);
};
