import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReader } from '../../src/reader.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('timerMutations', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('registers a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		reader.providers.timerMutations.registerMutationCallback(callback);
		expect(reader.providers.timerMutations.mutationCallbacks).toContain(callback);
	});

	it('unregisters a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		reader.providers.timerMutations.registerMutationCallback(callback);
		reader.providers.timerMutations.unregisterMutationCallback(callback);
		expect(reader.providers.timerMutations.mutationCallbacks).not.toContain(callback);
	});

	it('clears all timer mutation callbacks', () => {
		reader.providers.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.providers.timerMutations.registerMutationCallback((time: number) => time + 100);
		reader.providers.timerMutations.clearMutationCallbacks();
		expect(reader.providers.timerMutations.mutationCallbacks).toHaveLength(0);
	});

	it('applies mutations through registered callbacks', () => {
		reader.providers.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.providers.timerMutations.registerMutationCallback((time: number) => time + 100);
		const result = reader.providers.timerMutations.applyMutations(1000);
		expect(result).toBe(2100);
	});

	it('handles multiple callbacks in the correct order', () => {
		reader.providers.timerMutations.registerMutationCallback((time: number) => time * 2);
		reader.providers.timerMutations.registerMutationCallback((time: number) => time + 100);
		reader.providers.timerMutations.registerMutationCallback((time: number) => Math.floor(time / 10));
		const result = reader.providers.timerMutations.applyMutations(1000);
		expect(result).toBe(210);
	});

	it('returns the original time if no callbacks are registered', () => {
		const result = reader.providers.timerMutations.applyMutations(1000);
		expect(result).toBe(1000);
	});

	it('handles decimal results from callbacks', () => {
		reader.providers.timerMutations.registerMutationCallback((time: number) => time * 1.5);
		const result = reader.providers.timerMutations.applyMutations(1000);
		expect(result).toBe(1500);
	});
});
