import type { LibreReaderEnhancer } from '../enhancer.ts';

export type TimerMutationCallback = (waitTimeInMs: number) => number;

export class TimerMutationsEnhancer {
	#timerMutationCallbacks: TimerMutationCallback[] = [];

	registerWaitTimeMutationCallback(mutationCallback: TimerMutationCallback) {
		this.#timerMutationCallbacks.push(mutationCallback);
	}

	unregisterMutationCallback(mutationCallback: TimerMutationCallback) {
		this.#timerMutationCallbacks = this.#timerMutationCallbacks.filter((cb) => cb !== mutationCallback);
	}

	clearMutationCallbacks() {
		this.#timerMutationCallbacks = [];
	}

	process(waitTimeInMs: number) {
		let mutatedTime = waitTimeInMs;

		for (const mutationCallback of this.#timerMutationCallbacks) {
			mutatedTime = mutationCallback(mutatedTime);
		}

		return mutatedTime;
	}
}

export const withTimerMutations = (): LibreReaderEnhancer => {
	return (reader) => {
		reader.api.timerMutations = new TimerMutationsEnhancer();
	};
};
