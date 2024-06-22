export type DisplayMutationCallback = (text: string) => string;

export interface ProviderDisplay {
	registerMutationCallback(mutationCallback: DisplayMutationCallback): void;
	unregisterMutationCallback(mutationCallback: DisplayMutationCallback): void;
	clearMutationCallbacks(): void;
	process(text: string): string;
}
