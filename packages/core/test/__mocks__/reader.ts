import { type LibreReader, type LibreReaderOptions, createReader } from '../../src/reader.ts';
import { createMockStorage } from './storage.ts';

export const createMockReader = (options?: LibreReaderOptions): Promise<LibreReader> =>
	createReader({
		...options,
		dependencies: {
			storage: createMockStorage(options?.storage),
		},
	});
