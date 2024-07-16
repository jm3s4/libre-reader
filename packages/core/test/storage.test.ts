import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

describe('storage', () => {
	let storage: ILibreReaderStorage;

	beforeEach(async () => {
		storage = await createMockStorage();
	});

	afterEach(() => {
		storage.dispose({ clearStores: true });
	});

	describe('Initialization', () => {
		it('should initialize the database with default values', () => {
			expect(storage.db?.name).toBe('libreReader');
			expect(storage.db?.version).toBe(1);
			expect(storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});

		it('should initialize the database with custom values but should not override default stores', async () => {
			const customStorage = await createMockStorage({
				dbName: 'customName',
				dbVersion: 2,
				dbStores: ['foo', 'bar', 'baz'],
			});
			expect(customStorage.db?.name).toBe('customName');
			expect(customStorage.db?.version).toBe(2);
			expect(customStorage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(customStorage.db?.objectStoreNames.contains('settings')).toBe(true);
			expect(customStorage.db?.objectStoreNames.contains('foo')).toBe(true);
			expect(customStorage.db?.objectStoreNames.contains('bar')).toBe(true);
			expect(customStorage.db?.objectStoreNames.contains('baz')).toBe(true);
			customStorage.dispose();
		});
	});

	describe('CRUD operations', () => {
		it('should store a value in the store and retrieve it', async () => {
			const testKey = 'testKey';
			const testValue = { id: 'test', value: 'testValue' };
			await storage.set('settings', testKey, testValue);
			const result = await storage.get('settings', testKey);
			expect(result).toEqual(testValue);
		});

		it('should return undefined for non-existent key', async () => {
			const result = await storage.get('settings', 'nonexistent');
			expect(result).toBeUndefined();
		});

		it('should delete a value from the store', async () => {
			const testKey = 'testKey';
			const testValue = { id: 'test', value: 'testValue' };
			await storage.set('settings', testKey, testValue);
			await storage.delete('settings', testKey);
			const result = await storage.get('settings', testKey);
			expect(result).toBeUndefined();
		});

		it('should clear all values from the store', async () => {
			const testValue1 = { id: 'test1', value: 'testValue1' };
			const testValue2 = { id: 'test2', value: 'testValue2' };
			await storage.set('settings', 'key1', testValue1);
			await storage.set('settings', 'key2', testValue2);

			await storage.clear('settings');

			const result1 = await storage.get('settings', 'key1');
			const result2 = await storage.get('settings', 'key2');
			expect(result1).toBeUndefined();
			expect(result2).toBeUndefined();
		});

		it('should retrieve all values from a store', async () => {
			const testValue1 = { id: 'test1', value: 'testValue1' };
			const testValue2 = { id: 'test2', value: 'testValue2' };
			await storage.set('settings', 'key1', testValue1);
			await storage.set('settings', 'key2', testValue2);

			const allValues = await storage.getAll('settings');
			expect(allValues).toHaveLength(2);
			expect(allValues).toContainEqual(testValue1);
			expect(allValues).toContainEqual(testValue2);
		});
	});

	describe('Edge cases', () => {
		it('should handle storing and retrieving complex objects', async () => {
			const complexObject = {
				id: 'complex',
				nested: { a: 1, b: [1, 2, 3] },
				date: new Date(),
				// biome-ignore lint/nursery/useTopLevelRegex: <explanation>
				regex: /test/,
			};
			await storage.set('context', 'complexKey', complexObject);
			const retrieved = await storage.get('context', 'complexKey');
			expect(retrieved).toEqual(complexObject);
		});

		it('should handle updating existing values', async () => {
			await storage.set('settings', 'updateKey', { value: 'initial' });
			await storage.set('settings', 'updateKey', { value: 'updated' });
			const result = await storage.get('settings', 'updateKey');
			expect(result).toEqual({ value: 'updated' });
		});

		it('should handle concurrent operations', async () => {
			const entries = new Array(10).fill(null).map((_, i) => ({ key: `key${i}`, value: `value${i}` }));
			const operations = entries.map(({ key, value }) => storage.set('settings', key, value));
			await Promise.all(operations);
			const allValues = await storage.getAll('settings');
			expect(allValues).toHaveLength(10);
		});
	});
});
