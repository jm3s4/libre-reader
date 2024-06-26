import { beforeEach, describe, expect, it } from 'vitest';
import { DisplayMutationsEnhancer, withDisplayMutations } from '../../src/enhancers/display-mutations.ts';
import { createReader } from '../../src/factory.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('DisplayMutationsEnhancer', () => {
	let reader: LibreReader;
	let enhancer: DisplayMutationsEnhancer;

	beforeEach(() => {
		reader = createReader({ nodes: [] });
		enhancer = new DisplayMutationsEnhancer();
	});

	it('should create a DisplayMutationsEnhancer instance in the reader when the enhancer is used', () => {
		withDisplayMutations()(reader);
		expect(reader.api.displayMutations).toBeInstanceOf(DisplayMutationsEnhancer);
	});

	it('should register a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		enhancer.registerMutationCallback(callback);
		expect(enhancer.mutationCallbacks).toContain(callback);
	});

	it('should unregister a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		enhancer.registerMutationCallback(callback);
		enhancer.unregisterMutationCallback(callback);
		expect(enhancer.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all mutation callbacks', () => {
		enhancer.registerMutationCallback((text: string) => text.toUpperCase());
		enhancer.registerMutationCallback((text: string) => text.toLowerCase());
		enhancer.clearMutationCallbacks();
		expect(enhancer.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		enhancer.registerMutationCallback((text: string) => text.toUpperCase());
		enhancer.registerMutationCallback((text: string) => text.replace(/\s/g, '_'));
		enhancer.registerMutationCallback((text: string) => `${text} 😀`);
		const result = enhancer.applyMutations('hello world');
		expect(result).toBe('HELLO_WORLD 😀');
	});

	it('should trim input text when applying mutations', () => {
		enhancer.registerMutationCallback((text: string) => `[${text}]`);
		const result = enhancer.applyMutations('  hello  ');
		expect(result).toBe('[hello]');
	});

	it('should return the original text if no callbacks are registered', () => {
		const result = enhancer.applyMutations('hello');
		expect(result).toBe('hello');
	});

	it('should handle multiple callbacks in the correct order', () => {
		enhancer.registerMutationCallback((text: string) => text.toUpperCase());
		enhancer.registerMutationCallback((text: string) => `_${text}_`);
		enhancer.registerMutationCallback((text: string) => text.replace(/O/g, '0'));
		const result = enhancer.applyMutations('hello');
		expect(result).toBe('_HELL0_');
	});
});
