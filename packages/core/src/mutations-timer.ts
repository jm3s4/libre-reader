export type TimerMutationCallback = (waitTimeInMs: number) => number;

export interface ILibreReaderTimerMutations {
	mutationCallbacks: Readonly<TimerMutationCallback[]>;
	registerMutationCallback(mutationCallback: TimerMutationCallback): void;
	unregisterMutationCallback(mutationCallback: TimerMutationCallback): void;
	clearMutationCallbacks(): void;
	applyMutations(waitTimeInMs: number): number;
}

export class TimerMutationsFactory implements ILibreReaderTimerMutations {
	#mutationCallbacks: TimerMutationCallback[] = [];

	get mutationCallbacks() {
		return Object.freeze(this.#mutationCallbacks);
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

export function createTimerMutationsFactory() {
	return () => {
		return new TimerMutationsFactory();
	};
}
