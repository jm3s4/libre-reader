import type { LibreReaderEnhancer } from '../enhancer.ts';

export type DisplayMutationCallback = (text: string) => string;

export class DisplayMutationsEnhancer {
	#mutationCallbacks: DisplayMutationCallback[] = [];

	get mutationCallbacks() {
		return this.#mutationCallbacks;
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

export const withDisplayMutations = (): LibreReaderEnhancer => {
	return (reader) => {
		reader.api.displayMutations = new DisplayMutationsEnhancer();
	};
};
