import type { LibreReader } from '../reader.ts';

export type CurrentValueOptions = {
	/**
	 * If `true`, the returned value will be a plain string without any mutations applied.
	 * @default false
	 */
	omitMutations?: boolean;
};

/**
 * Calculates the reader's current value by iterating over nodes based on the checkpoint and concatenating their values.
 *
 * @param reader The LibreReader instance.
 * @param options.omitMutations {@link CurrentValueOptions.omitMutations}
 * @return The final trimmed value produced by concatenating the nodes.
 */
export function currentValue({ context, wpc, api }: LibreReader, options?: CurrentValueOptions): string {
	let value = '';

	for (let i = 0; i < wpc; i++) {
		const node = context.nodesList.get(context.snapshot.checkpoint + i);
		if (node) {
			value += `${node.value} `;
		}
	}

	if (options?.omitMutations) {
		return value.trim();
	}

	return api.displayMutations?.applyMutations(value.trim()) ?? value.trim();
}
