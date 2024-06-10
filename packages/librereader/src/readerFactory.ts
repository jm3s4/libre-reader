import { createStateChangeEvent } from './events/stateChange.ts';
import type { LibreReaderPlugin } from './plugin.ts';
import { LibreReader, type LibreReaderOptions, type LibreReaderProviders } from './reader.ts';

import type { LibreReaderNode } from './types.ts';

type CreateProxiedReaderOptions = {
	nodes: LibreReaderNode[];
	options?: Partial<LibreReaderOptions>;
	providers?: LibreReaderProviders;
	plugins?: LibreReaderPlugin[];
};

export function createProxiedReader({ nodes, options, providers, plugins }: CreateProxiedReaderOptions) {
	const reader = new LibreReader(nodes, options, providers, plugins);

	return new Proxy(reader, {
		set: (target, property, value) => {
			const oldValue = target[property as keyof LibreReader];

			target[property as keyof LibreReader] = value as never;

			if (oldValue !== value) {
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
