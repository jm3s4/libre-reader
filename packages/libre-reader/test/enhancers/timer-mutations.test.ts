import { beforeEach, describe, expect, it } from 'vitest';
import { TimerMutationsEnhancer, withTimerMutations } from '../../src/enhancers/timer-mutations.ts';
import { createReader } from '../../src/factory.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('TimerMutationsEnhancer', () => {
	let reader: LibreReader;
	let enhancer: TimerMutationsEnhancer;

	beforeEach(() => {
		reader = createReader({ nodes: [] });
		enhancer = new TimerMutationsEnhancer();
	});

	it('should create a TimerMutationsEnhancer instance in the reader when the enhancer is used', () => {
		withTimerMutations()(reader);
		expect(reader.api.timerMutations).toBeInstanceOf(TimerMutationsEnhancer);
	});

	it('should register a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		enhancer.registerMutationCallback(callback);
		expect(enhancer.mutationCallbacks).toContain(callback);
	});

	it('should unregister a timer mutation callback', () => {
		const callback = (time: number) => time * 2;
		enhancer.registerMutationCallback(callback);
		enhancer.unregisterMutationCallback(callback);
		expect(enhancer.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all timer mutation callbacks', () => {
		enhancer.registerMutationCallback((time: number) => time * 2);
		enhancer.registerMutationCallback((time: number) => time + 100);
		enhancer.clearMutationCallbacks();
		expect(enhancer.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		enhancer.registerMutationCallback((time: number) => time * 2);
		enhancer.registerMutationCallback((time: number) => time + 100);
		const result = enhancer.applyMutations(1000);
		expect(result).toBe(2100);
	});

	it('should handle multiple callbacks in the correct order', () => {
		enhancer.registerMutationCallback((time: number) => time * 2);
		enhancer.registerMutationCallback((time: number) => time + 100);
		enhancer.registerMutationCallback((time: number) => Math.floor(time / 10));
		const result = enhancer.applyMutations(1000);
		expect(result).toBe(210);
	});

	it('should return the original time if no callbacks are registered', () => {
		const result = enhancer.applyMutations(1000);
		expect(result).toBe(1000);
	});

	it('should handle decimal results from callbacks', () => {
		enhancer.registerMutationCallback((time: number) => time * 1.5);
		const result = enhancer.applyMutations(1000);
		expect(result).toBe(1500);
	});
});
