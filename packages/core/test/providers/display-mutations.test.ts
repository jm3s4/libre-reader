import { beforeEach, describe, expect, it } from 'vitest';
import { createReader } from '../../src/factory.ts';
import { DisplayMutationsProvider, provideDisplayMutations } from '../../src/providers/display-mutations.ts';
import type { LibreReader } from '../../src/reader.ts';

describe('DisplayMutationsProvider', () => {
	let reader: LibreReader;
	let provider: DisplayMutationsProvider;

	beforeEach(() => {
		reader = createReader({ nodes: [] });
		provider = new DisplayMutationsProvider();
	});

	it('should create a DisplayMutationsProvider instance in the reader when the provider is used', () => {
		provideDisplayMutations()(reader);
		expect(reader.api.displayMutations).toBeInstanceOf(DisplayMutationsProvider);
	});

	it('should register a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		provider.registerMutationCallback(callback);
		expect(provider.mutationCallbacks).toContain(callback);
	});

	it('should unregister a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		provider.registerMutationCallback(callback);
		provider.unregisterMutationCallback(callback);
		expect(provider.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all mutation callbacks', () => {
		provider.registerMutationCallback((text: string) => text.toUpperCase());
		provider.registerMutationCallback((text: string) => text.toLowerCase());
		provider.clearMutationCallbacks();
		expect(provider.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		provider.registerMutationCallback((text: string) => text.toUpperCase());
		provider.registerMutationCallback((text: string) => text.replace(/\s/g, '_'));
		provider.registerMutationCallback((text: string) => `${text} 😀`);
		const result = provider.applyMutations('hello world');
		expect(result).toBe('HELLO_WORLD 😀');
	});

	it('should trim input text when applying mutations', () => {
		provider.registerMutationCallback((text: string) => `[${text}]`);
		const result = provider.applyMutations('  hello  ');
		expect(result).toBe('[hello]');
	});

	it('should return the original text if no callbacks are registered', () => {
		const result = provider.applyMutations('hello');
		expect(result).toBe('hello');
	});

	it('should handle multiple callbacks in the correct order', () => {
		provider.registerMutationCallback((text: string) => text.toUpperCase());
		provider.registerMutationCallback((text: string) => `_${text}_`);
		provider.registerMutationCallback((text: string) => text.replace(/O/g, '0'));
		const result = provider.applyMutations('hello');
		expect(result).toBe('_HELL0_');
	});
});
