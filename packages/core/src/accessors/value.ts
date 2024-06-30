import type { LibreReader } from '../reader';

/**
 * Calculates the reader value by iterating over nodes based on the checkpoint and concatenating their values.
 *
 * @param reader The LibreReader instance.
 * @return The final trimmed value produced by concatenating the nodes.
 */
export function value({ ctx, wpc }: LibreReader): string {
	let value = '';

	for (let i = 0; i < wpc; i++) {
		const node = ctx.nodesList.get(ctx.snapshot.checkpoint + i);
		if (node) {
			value += `${node.value} `;
		}
	}

	return value.trim();
}
