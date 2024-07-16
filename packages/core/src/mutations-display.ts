export type DisplayMutationCallback = (text: string) => string;

export interface ILibreReaderDisplayMutations {
	mutationCallbacks: Readonly<DisplayMutationCallback[]>;
	registerMutationCallback(mutationCallback: DisplayMutationCallback): void;
	unregisterMutationCallback(mutationCallback: DisplayMutationCallback): void;
	clearMutationCallbacks(): void;
	applyMutations(text: string): string;
}

export class DisplayMutationsFactory implements ILibreReaderDisplayMutations {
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

export function createDisplayMutationsFactory() {
	return () => {
		return new DisplayMutationsFactory();
	};
}
