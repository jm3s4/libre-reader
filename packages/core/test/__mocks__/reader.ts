import { type LibreReader, type LibreReaderOptions, createReader } from '../../src/reader.ts';
import { createMockStorage } from './storage.ts';

export const createMockReader = (options?: LibreReaderOptions): LibreReader => {
	const reader = createReader({
		...options,
		dependencies: {
			storage: createMockStorage(options?.storage),
		},
	});

	return reader;
};
