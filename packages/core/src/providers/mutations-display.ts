export type DisplayMutationCallback = (text: string) => string;

export class LibreReaderDisplayMutationsProvider {
	#mutationCallbacks: DisplayMutationCallback[] = [];

	get mutationCallbacks() {
		return Object.freeze(this.#mutationCallbacks);
	}

	registerMutationCallback(mutationCallback: DisplayMutationCallback) {
		this.#mutationCallbacks.push(mutationCallback);
	}

	unregisterMutationCallback(mutationCallback: DisplayMutationCallback) {
		this.#mutationCallbacks = this.#mutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearMutationCallbacks() {
		this.#mutationCallbacks = [];
	}

	applyMutations(text: string) {
		let mutatedText = text;

		for (const mutationCallback of this.#mutationCallbacks) {
			mutatedText = mutationCallback(mutatedText.trim());
		}

		return mutatedText;
	}
}
