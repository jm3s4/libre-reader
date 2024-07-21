import type { LibreReader } from '../reader.ts';

export type TimerMutationCallback = (waitTimeInMs: number) => number;

export class LibreReaderTimerMutationsProvider {
	#reader: LibreReader;
	#mutationCallbacks: TimerMutationCallback[] = [];

	get mutationCallbacks() {
		return Object.freeze(this.#mutationCallbacks);
	}

	constructor(reader: LibreReader) {
		this.#reader = reader;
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
