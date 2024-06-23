import { LibreReader, type LibreReaderOptions } from './reader';

export function createReader(options: LibreReaderOptions) {
	const reader = new LibreReader(options);
	return reader;
}
