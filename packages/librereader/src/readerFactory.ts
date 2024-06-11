import { createStateChangeEvent } from './events/stateChange.ts';
import type { LibreReaderPlugin } from './plugin.ts';
import { LibreReader, type LibreReaderOptions, type LibreReaderProviders } from './reader.ts';

import type { LibreReaderNode } from './types.ts';

type CreateReaderOptions = {
	nodes: LibreReaderNode[];
	options?: Partial<LibreReaderOptions>;
	providers?: LibreReaderProviders;
	plugins?: LibreReaderPlugin[];
};

export function createReader({ nodes, options, providers, plugins }: CreateReaderOptions) {
	const reader = new LibreReader(nodes, options, providers, plugins);

	return new Proxy(reader, {
		set: (target, property, value) => {
			const oldValue = target[property as keyof LibreReader];

			if (oldValue !== value) {
				(target as unknown as Record<string, unknown>)[property as string] = value;

				target.dispatchEvent(
					createStateChangeEvent({
						property,
						oldValue,
						value,
					}),
				);
			}

			return true;
		},
	});
}
