import fakeIndexedDB from 'fake-indexeddb';
import { type ILibreReaderStorage, LibreReaderStorage, type LibreReaderStorageOptions } from '../../src/storage.ts';

export const createMockStorage = (options?: Omit<LibreReaderStorageOptions, 'idbFactory'>): ILibreReaderStorage => {
	const storage = new LibreReaderStorage({
		...options,
		idbFactory: fakeIndexedDB,
	});
	return storage;
};
