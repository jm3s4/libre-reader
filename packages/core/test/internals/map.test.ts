import { describe, expect, it } from 'vitest';
import { insertAfter, insertBefore } from '../../src/internals/map.ts';

describe('map', () => {
	describe('insertBefore', () => {
		it('inserts a new entry before a specified key', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertBefore(map, { beforeKey: 'b', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['x', 99],
				['b', 2],
				['c', 3],
			]);
		});

		it('moves an existing entry to a new position', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertBefore(map, { beforeKey: 'b', entryKey: 'b', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 99],
				['c', 3],
			]);
		});

		it('adds an entry at the end if the before key does not exist', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
			]);
			const result = insertBefore(map, { beforeKey: 'z', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
			]);
		});

		it('handles inserting before the first element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['x', 99],
				['a', 1],
				['b', 2],
				['c', 3],
			]);
		});

		it('handles inserting before the last element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertBefore(map, { beforeKey: 'c', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
				['c', 3],
			]);
		});

		it('handles inserting into an empty map', () => {
			const map = new Map();
			const result = insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([['x', 99]]);
		});
	});

	describe('insertAfter', () => {
		it('inserts a new entry after a specified key', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertAfter(map, { afterKey: 'b', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
				['c', 3],
			]);
		});

		it('moves an existing entry to a new position', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertAfter(map, { afterKey: 'b', entryKey: 'b', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 99],
				['c', 3],
			]);
		});

		it('adds an entry at the end if the after key does not exist', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
			]);
			const result = insertAfter(map, { afterKey: 'z', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['x', 99],
			]);
		});

		it('handles inserting after the first element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertAfter(map, { afterKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['x', 99],
				['b', 2],
				['c', 3],
			]);
		});

		it('handles inserting after the last element', () => {
			const map = new Map([
				['a', 1],
				['b', 2],
				['c', 3],
			]);
			const result = insertAfter(map, { afterKey: 'c', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([
				['a', 1],
				['b', 2],
				['c', 3],
				['x', 99],
			]);
		});

		it('handles inserting into an empty map', () => {
			const map = new Map();
			const result = insertBefore(map, { beforeKey: 'a', entryKey: 'x', entry: 99 });
			expect(Array.from(result.entries())).toEqual([['x', 99]]);
		});
	});
});
