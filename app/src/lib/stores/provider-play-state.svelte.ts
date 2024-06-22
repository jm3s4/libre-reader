import type { PlayStateMutationCallback, ProviderPlayState } from 'libre-reader';

export class ProviderPlayStateStore implements ProviderPlayState {
	#waitTimeMutationCallbacks: PlayStateMutationCallback[] = [];

	registerWaitTimeMutationCallback(mutationCallback: PlayStateMutationCallback) {
		this.#waitTimeMutationCallbacks.push(mutationCallback);
	}

	unregisterWaitTimeMutationCallback(mutationCallback: PlayStateMutationCallback) {
		this.#waitTimeMutationCallbacks = this.#waitTimeMutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearWaitTimeMutationCallbacks() {
		this.#waitTimeMutationCallbacks = [];
	}

	process(waitTimeInMs: number) {
		let mutatedTime = waitTimeInMs;

		for (const mutationCallback of this.#waitTimeMutationCallbacks) {
			mutatedTime = mutationCallback(mutatedTime);
		}

		return mutatedTime;
	}
}
