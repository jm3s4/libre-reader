import type { LibreReaderParser } from './parser.ts';
import type { Plugin } from './plugin.ts';
import { LibreReader, type LibreReaderOptions, type LibreReaderProvidersFn } from './reader.ts';

type CreateReaderOptions = {
	options?: Partial<LibreReaderOptions>;
	providers?: LibreReaderProvidersFn[];
	plugins?: Plugin[];
};

export function createProxiedReader(parser: LibreReaderParser, { options, providers, plugins }: CreateReaderOptions) {
	const reader = new LibreReader(parser, {
		options,
		providers,
		plugins,
	});

	return new Proxy(reader, {
		set: (target, property, value) => {
			const oldValue = target[property as keyof LibreReader];

			if (oldValue !== value) {
				(target as unknown as Record<string, unknown>)[property as string] = value;
				target.eventManager.emit('change', { property, oldValue, value });
			}

			return true;
		},
	});
}
