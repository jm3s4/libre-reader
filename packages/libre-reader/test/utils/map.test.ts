import { describe, expect, it } from 'bun:test';
import { map as mapUtils } from '../../src/utils/map.ts';

describe('map', () => {
	describe('insertBefore', () => {
		it('should insert a new entry before a specified key', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertBefore(map, { beforeKey: 'b', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['x', 99],
				['b', 2],
				['c', 3],
			]);
		});

		it('should move entry to the position before the specified key if keys are the same', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertBefore(map, { beforeKey: 'b', entryKey: 'b', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 99],
				['c', 3],
			]);
		});

		it('should add entry at the end if the before key does not exist', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
			]);
			const result = mapUtils.insertBefore(map, { beforeKey: 'z', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
			]);
		});

		it('should handle inserting before the first element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['x', 99],
				['a', 1],
				['b', 2],
				['c', 3],
			]);
		});

		it('should handle inserting before the last element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertBefore(map, { beforeKey: 'c', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
				['c', 3],
			]);
		});

		it('should handle inserting into an empty map', () => {
			const map = new Map();
			const result = mapUtils.insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([['x', 99]]);
		});
	});

	describe('insertAfter function', () => {
		it('should insert entry after specified key', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertAfter(map, { afterKey: 'b', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
				['c', 3],
			]);
		});

		it('should move entry to the position after the specified key if keys are the same', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertAfter(map, { afterKey: 'b', entryKey: 'b', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 99],
				['c', 3],
			]);
		});

		it('should add entry at the end if the after key does not exist', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
			]);
			const result = mapUtils.insertAfter(map, { afterKey: 'z', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
			]);
		});

		it('should handle inserting after the first element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertAfter(map, { afterKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['x', 99],
				['b', 2],
				['c', 3],
			]);
		});

		it('should handle inserting after the last element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = mapUtils.insertAfter(map, { afterKey: 'c', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['c', 3],
				['x', 99],
			]);
		});

		it('should handle inserting into an empty map', () => {
			const map = new Map();
			const result = mapUtils.insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([['x', 99]]);
		});
	});
});
