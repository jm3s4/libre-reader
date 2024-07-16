import fakeIndexedDB from 'fake-indexeddb';
import { type ILibreReaderStorage, type LibreReaderStorageOptions, createStorageFactory } from '../../src/index.ts';

export const createMockStorage = async (options?: LibreReaderStorageOptions): Promise<ILibreReaderStorage> => {
	const createStorage = createStorageFactory(fakeIndexedDB);
	return await createStorage(options);
};
