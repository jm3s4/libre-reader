import type { LibreReaderProvider } from '../provider.ts';

export type TimerMutationCallback = (waitTimeInMs: number) => number;

export class TimerMutationsProvider {
	#mutationCallbacks: TimerMutationCallback[] = [];

	get mutationCallbacks() {
		return this.#mutationCallbacks;
	}

	registerMutationCallback(mutationCallback: TimerMutationCallback) {
		this.#mutationCallbacks.push(mutationCallback);
	}

	unregisterMutationCallback(mutationCallback: TimerMutationCallback) {
		this.#mutationCallbacks = this.#mutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearMutationCallbacks() {
		this.#mutationCallbacks = [];
	}

	applyMutations(waitTimeInMs: number) {
		let mutatedTime = waitTimeInMs;

		for (const mutationCallback of this.#mutationCallbacks) {
			mutatedTime = mutationCallback(mutatedTime);
		}

		return mutatedTime;
	}
}

export const provideTimerMutations = (): LibreReaderProvider => {
	return (reader) => {
		reader.api.timerMutations = new TimerMutationsProvider();
	};
};
