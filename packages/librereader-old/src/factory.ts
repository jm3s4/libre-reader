import type { LibreReaderParser } from './parser.ts';
import type { Plugin } from './plugin.ts';
import type { LibreReaderProviderSetupFn } from './providers/index.ts';
import { LibreReader, type LibreReaderOptions } from './reader.ts';

type CreateReaderOptions = {
	options?: Partial<LibreReaderOptions>;
	providers?: LibreReaderProviderSetupFn[];
	plugins?: Plugin[];
};

export function createProxiedReader(parser: LibreReaderParser, { options, providers, plugins }: CreateReaderOptions) {
	const reader = new LibreReader(parser, {
		options,
		providers,
		plugins,
	});

	return reader;
}
