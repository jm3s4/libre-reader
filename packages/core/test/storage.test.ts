import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReader } from '../src/reader.ts';
import { createMockReader } from './__mocks__/reader.ts';

describe('storage', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(async () => {
		await reader.dispose({
			storage: {
				clearStores: true,
			},
		});
	});

	describe('Initialization', () => {
		it('initializes the database with the default values after performing a getAll operation', async () => {
			expect(reader.storage.db).toBeNull();
			await reader.storage.getAll('context');
			expect(reader.storage.db?.name).toBe('libreReader');
			expect(reader.storage.db?.version).toBe(1);
			expect(reader.storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(reader.storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});

		it('initializes the database with the default values after performing a get operation', async () => {
			expect(reader.storage.db).toBeNull();
			await reader.storage.get('context', 'state');
			expect(reader.storage.db?.name).toBe('libreReader');
			expect(reader.storage.db?.version).toBe(1);
			expect(reader.storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(reader.storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});

		it('initializes the database with the default values after performing a set operation', async () => {
			expect(reader.storage.db).toBeNull();
			await reader.storage.set('context', 'state', { value: 'test' });
			expect(reader.storage.db?.name).toBe('libreReader');
			expect(reader.storage.db?.version).toBe(1);
			expect(reader.storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(reader.storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});

		it('initializes the database with the default values after performing a delete operation', async () => {
			expect(reader.storage.db).toBeNull();
			await reader.storage.delete('context', 'state');
			expect(reader.storage.db?.name).toBe('libreReader');
			expect(reader.storage.db?.version).toBe(1);
			expect(reader.storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(reader.storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});

		it('initializes the database with the default values after performing a clear operation', async () => {
			expect(reader.storage.db).toBeNull();
			await reader.storage.clear('context');
			expect(reader.storage.db?.name).toBe('libreReader');
			expect(reader.storage.db?.version).toBe(1);
			expect(reader.storage.db?.objectStoreNames.contains('context')).toBe(true);
			expect(reader.storage.db?.objectStoreNames.contains('settings')).toBe(true);
		});
	});

	describe('CRUD operations', () => {
		it('stores a value and retrieves it', async () => {
			const testKey = 'testKey';
			const testValue = { id: 'test', value: 'testValue' };
			await reader.storage.set('settings', testKey, testValue);
			const result = await reader.storage.get('settings', testKey);
			expect(result).toEqual(testValue);
		});

		it('returns undefined for non-existent key', async () => {
			const result = await reader.storage.get('settings', 'nonexistent');
			expect(result).toBeUndefined();
		});

		it('deletes a value from the store', async () => {
			const testKey = 'testKey';
			const testValue = { id: 'test', value: 'testValue' };
			await reader.storage.set('settings', testKey, testValue);
			await reader.storage.delete('settings', testKey);
			const result = await reader.storage.get('settings', testKey);
			expect(result).toBeUndefined();
		});

		it('clears all values from the store', async () => {
			const testValue1 = { id: 'test1', value: 'testValue1' };
			const testValue2 = { id: 'test2', value: 'testValue2' };
			await reader.storage.set('settings', 'key1', testValue1);
			await reader.storage.set('settings', 'key2', testValue2);

			await reader.storage.clear('settings');

			const result1 = await reader.storage.get('settings', 'key1');
			const result2 = await reader.storage.get('settings', 'key2');
			expect(result1).toBeUndefined();
			expect(result2).toBeUndefined();
		});

		it('retrieves all values from the store', async () => {
			const testValue1 = { id: 'test1', value: 'testValue1' };
			const testValue2 = { id: 'test2', value: 'testValue2' };
			await reader.storage.set('settings', 'key1', testValue1);
			await reader.storage.set('settings', 'key2', testValue2);

			const allValues = await reader.storage.getAll('settings');
			expect(allValues).toHaveLength(2);
			expect(allValues).toContainEqual(testValue1);
			expect(allValues).toContainEqual(testValue2);
		});
	});

	describe('Edge cases', () => {
		it('handles storing and retrieving complex objects', async () => {
			const complexObject = {
				id: 'complex',
				nested: { a: 1, b: [1, 2, 3] },
				date: new Date(),
				// biome-ignore lint/nursery/useTopLevelRegex: <explanation>
				regex: /test/,
			};
			await reader.storage.set('context', 'complexKey', complexObject);
			const retrieved = await reader.storage.get('context', 'complexKey');
			expect(retrieved).toEqual(complexObject);
		});

		it('handles updating existing values', async () => {
			await reader.storage.set('settings', 'updateKey', { value: 'initial' });
			await reader.storage.set('settings', 'updateKey', { value: 'updated' });
			const result = await reader.storage.get('settings', 'updateKey');
			expect(result).toEqual({ value: 'updated' });
		});

		it('handles concurrent operations', async () => {
			const entries = new Array(10).fill(null).map((_, i) => ({ key: `key${i}`, value: `value${i}` }));
			const operations = entries.map(({ key, value }) => reader.storage.set('settings', key, value));
			await Promise.all(operations);
			const allValues = await reader.storage.getAll('settings');
			expect(allValues).toHaveLength(10);
		});
	});
});
