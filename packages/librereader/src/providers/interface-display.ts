export type InterfaceDisplayMutationCallback = (text: string) => string;

export interface InterfaceDisplayProvider {
	registerMutationCallback(mutationCallback: InterfaceDisplayMutationCallback): void;
	process(text: string): string;
}
