import type { LibreReaderPlugin } from '../src/plugins/index.ts';
import { DEFAULT_EVENTS, LibreReader, type LibreReaderOptions, type LibreReaderProviders } from './reader.ts';
import type { LibreReaderNode } from './readerNode.ts';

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
					new CustomEvent(DEFAULT_EVENTS.stateChange, {
						detail: {
							property,
							oldValue,
							value,
						},
					}),
				);
			}

			return true;
		},
	});
}
