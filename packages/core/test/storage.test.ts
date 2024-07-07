import fakeIndexedDB from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
	DB_NAME,
	DB_STORE_CONTEXT,
	DB_STORE_CONTEXT_KEY,
	DB_STORE_SETTINGS,
	DB_STORE_SETTINGS_KEY,
	DB_VERSION,
	LibreReaderStorageManager,
} from '../src/storage.ts';

describe('LibreReaderStorageManager', () => {
	let storageManager: LibreReaderStorageManager;

	beforeEach(() => {
		storageManager = new LibreReaderStorageManager(fakeIndexedDB);
	});

	afterEach(() => {
		storageManager.dispose();
	});

	describe('constructor', () => {
		it('should initialize the database', async () => {
			const db = await new Promise<IDBDatabase>((resolve, reject) => {
				const request = fakeIndexedDB.open(DB_NAME, DB_VERSION);
				request.onerror = () => reject(request.error);
				request.onsuccess = () => resolve(request.result);
			});

			expect(db.objectStoreNames.contains(DB_STORE_CONTEXT)).toBe(true);
			expect(db.objectStoreNames.contains(DB_STORE_SETTINGS)).toBe(true);
		});
	});

	describe('put and get', () => {
		it('should store a value in the store and retrieve it', async () => {
			const testValue = { id: 'test', value: 'testValue' };
			await storageManager.put({ store: DB_STORE_SETTINGS, key: DB_STORE_SETTINGS_KEY, value: testValue });
			const result = await storageManager.get({ store: DB_STORE_SETTINGS, key: DB_STORE_SETTINGS_KEY });

			expect(result).toEqual(testValue);
		});

		it('should return undefined for non-existent key', async () => {
			const result = await storageManager.get({ store: DB_STORE_CONTEXT, key: 'nonexistent' });

			expect(result).toBeUndefined();
		});
	});

	describe('delete', () => {
		it('should delete a value from the store', async () => {
			const testValue = { id: 'test', value: 'testValue' };
			await storageManager.put({ store: DB_STORE_CONTEXT, key: DB_STORE_CONTEXT_KEY, value: testValue });
			await storageManager.delete({ store: DB_STORE_CONTEXT, key: DB_STORE_CONTEXT_KEY });
			const result = await storageManager.get({ store: DB_STORE_CONTEXT, key: DB_STORE_CONTEXT_KEY });

			expect(result).toBeUndefined();
		});
	});

	describe('clear', () => {
		it('should clear all values from the store', async () => {
			const testValue1 = { id: 'test1', value: 'testValue1' };
			const testValue2 = { id: 'test2', value: 'testValue2' };
			await storageManager.put({ store: DB_STORE_SETTINGS, key: 'key1', value: testValue1 });
			await storageManager.put({ store: DB_STORE_SETTINGS, key: 'key2', value: testValue2 });

			await storageManager.clear({ store: DB_STORE_SETTINGS });

			const result1 = await storageManager.get({ store: DB_STORE_SETTINGS, key: 'key1' });
			const result2 = await storageManager.get({ store: DB_STORE_SETTINGS, key: 'key2' });
			expect(result1).toBeUndefined();
			expect(result2).toBeUndefined();
		});
	});
});
