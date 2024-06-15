import type { InterfaceDisplayMutationCallback, InterfaceDisplayProvider, LibreReader } from 'librereader';

export class InterfaceDisplayProviderStore implements InterfaceDisplayProvider {
	#mutationCallbacks: InterfaceDisplayMutationCallback[] = [];

	registerMutationCallback(mutationCallback: InterfaceDisplayMutationCallback) {
		this.#mutationCallbacks.push(mutationCallback);
	}

	unregisterMutationCallback(mutationCallback: InterfaceDisplayMutationCallback) {
		this.#mutationCallbacks = this.#mutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearMutationCallbacks() {
		this.#mutationCallbacks = [];
	}

	process(text: string) {
		let mutatedText = text;

		for (const mutationCallback of this.#mutationCallbacks) {
			mutatedText = mutationCallback(text);
		}

		return mutatedText;
	}
}

export function provideInterfaceDisplay() {
	return (reader: LibreReader) => {
		reader.providers.interfaceDisplay = new InterfaceDisplayProviderStore();
	};
}
