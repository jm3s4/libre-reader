export type PlayStateMutationCallback = (waitTimeInMs: number) => number;

export interface ProviderPlayState {
	registerWaitTimeMutationCallback(mutationCallback: PlayStateMutationCallback): void;
	unregisterWaitTimeMutationCallback(mutationCallback: PlayStateMutationCallback): void;
	clearWaitTimeMutationCallbacks(): void;
	process(waitTimeInMs: number): number;
}
