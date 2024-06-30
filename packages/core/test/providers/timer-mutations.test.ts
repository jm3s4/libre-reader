import { beforeEach, describe, expect, it } from 'vitest';
import { createReader } from '../../src/factory.ts';
import { TimerMutationsProvider, provideTimerMutations } from '../../src/providers/timer-mutations.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('TimerMutationsProvider', () => {
	let reader: LibreReader;
	let provider: TimerMutationsProvider;

	beforeEach(() => {
		reader = createReader({ nodes: [] });
		provider = new TimerMutationsProvider();
	});

	it('should create a TimerMutationsProvider instance in the reader when the provider is used', () => {
		provideTimerMutations()(reader);
		expect(reader.api.timerMutations).toBeInstanceOf(TimerMutationsProvider);
	});

	it('should register a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		provider.registerMutationCallback(callback);
		expect(provider.mutationCallbacks).toContain(callback);
	});

	it('should unregister a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		provider.registerMutationCallback(callback);
		provider.unregisterMutationCallback(callback);
		expect(provider.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all timer mutation callbacks', () => {
		provider.registerMutationCallback((time: number) => time * 2);
		provider.registerMutationCallback((time: number) => time + 100);
		provider.clearMutationCallbacks();
		expect(provider.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		provider.registerMutationCallback((time: number) => time * 2);
		provider.registerMutationCallback((time: number) => time + 100);
		const result = provider.applyMutations(1000);
		expect(result).toBe(2100);
	});

	it('should handle multiple callbacks in the correct order', () => {
		provider.registerMutationCallback((time: number) => time * 2);
		provider.registerMutationCallback((time: number) => time + 100);
		provider.registerMutationCallback((time: number) => Math.floor(time / 10));
		const result = provider.applyMutations(1000);
		expect(result).toBe(210);
	});

	it('should return the original time if no callbacks are registered', () => {
		const result = provider.applyMutations(1000);
		expect(result).toBe(1000);
	});

	it('should handle decimal results from callbacks', () => {
		provider.registerMutationCallback((time: number) => time * 1.5);
		const result = provider.applyMutations(1000);
		expect(result).toBe(1500);
	});
});
