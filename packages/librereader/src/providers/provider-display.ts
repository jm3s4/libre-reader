export type DisplayMutationCallback = (text: string) => string;

export interface ProviderDisplay {
	registerMutationCallback(mutationCallback: DisplayMutationCallback): void;
	process(text: string): string;
}
