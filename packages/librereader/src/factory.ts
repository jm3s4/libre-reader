import type { LibreReaderParser } from './parser.ts';
import type { LibreReaderPlugin } from './plugins/index.ts';
import { DEFAULT_EVENTS, LibreReader, type LibreReaderOptions, type LibreReaderProviders } from './reader.ts';

type CreateReaderOptions = {
	parser: LibreReaderParser;
	options?: Partial<LibreReaderOptions>;
	providers?: LibreReaderProviders;
	plugins?: LibreReaderPlugin[];
};

export function createReader({ parser, options, providers, plugins }: CreateReaderOptions) {
	const reader = new LibreReader(parser, options, providers, plugins);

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
