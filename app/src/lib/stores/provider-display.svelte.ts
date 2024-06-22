import type { DisplayMutationCallback, ProviderDisplay } from 'libre-reader';

export class ProviderDisplayStore implements ProviderDisplay {
	#mutationCallbacks: DisplayMutationCallback[] = [];

	registerMutationCallback(mutationCallback: DisplayMutationCallback) {
		this.#mutationCallbacks.push(mutationCallback);
	}

	unregisterMutationCallback(mutationCallback: DisplayMutationCallback) {
		this.#mutationCallbacks = this.#mutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearMutationCallbacks() {
		this.#mutationCallbacks = [];
	}

	process(text: string) {
		let mutatedText = text;

		for (const mutationCallback of this.#mutationCallbacks) {
			mutatedText = mutationCallback(mutatedText.trim());
		}

		return mutatedText;
	}
}
