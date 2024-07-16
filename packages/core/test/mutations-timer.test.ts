import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

describe('timerMutations', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		reader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});
	});

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should register a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		reader.timerMutations.registerMutationCallback(callback);
		expect(reader.timerMutations.mutationCallbacks).toContain(callback);
	});

	it('should unregister a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		reader.timerMutations.registerMutationCallback(callback);
		reader.timerMutations.unregisterMutationCallback(callback);
		expect(reader.timerMutations.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all timer mutation callbacks', () => {
		reader.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.timerMutations.registerMutationCallback((time: number) => time + 100);
		reader.timerMutations.clearMutationCallbacks();
		expect(reader.timerMutations.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		reader.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.timerMutations.registerMutationCallback((time: number) => time + 100);
		const result = reader.timerMutations.applyMutations(1000);
		expect(result).toBe(2100);
	});

	it('should handle multiple callbacks in the correct order', () => {
		reader.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.timerMutations.registerMutationCallback((time: number) => time + 100);
		reader.timerMutations.registerMutationCallback((time: number) => Math.floor(time / 10));
		const result = reader.timerMutations.applyMutations(1000);
		expect(result).toBe(210);
	});

	it('should return the original time if no callbacks are registered', () => {
		const result = reader.timerMutations.applyMutations(1000);
		expect(result).toBe(1000);
	});

	it('should handle decimal results from callbacks', () => {
		reader.timerMutations.registerMutationCallback((time: number) => time * 1.5);
		const result = reader.timerMutations.applyMutations(1000);
		expect(result).toBe(1500);
	});
});
