import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReader } from '../../src/reader.ts';
import { createMockReader } from '../__mocks__/reader.ts';

describe('displayMutations', () => {
	let reader: LibreReader;

	beforeEach(async () => {
		reader = await createMockReader();
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('registers a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		reader.providers.displayMutations.registerMutationCallback(callback);
		expect(reader.providers.displayMutations.mutationCallbacks).toContain(callback);
	});

	it('unregisters a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		reader.providers.displayMutations.registerMutationCallback(callback);
		reader.providers.displayMutations.unregisterMutationCallback(callback);
		expect(reader.providers.displayMutations.mutationCallbacks).not.toContain(callback);
	});

	it('clears all mutation callbacks', () => {
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.toLowerCase());
		reader.providers.displayMutations.clearMutationCallbacks();
		expect(reader.providers.displayMutations.mutationCallbacks).toHaveLength(0);
	});

	it('applies mutations through registered callbacks', () => {
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.replace(/\s/g, '_'));
		reader.providers.displayMutations.registerMutationCallback((text: string) => `${text} 😀`);
		const result = reader.providers.displayMutations.applyMutations('hello world');
		expect(result).toBe('HELLO_WORLD 😀');
	});

	it('trims input text when applying mutations', () => {
		reader.providers.displayMutations.registerMutationCallback((text: string) => `[${text}]`);
		const result = reader.providers.displayMutations.applyMutations('  hello  ');
		expect(result).toBe('[hello]');
	});

	it('returns the original text if no callbacks are registered', () => {
		const result = reader.providers.displayMutations.applyMutations('hello');
		expect(result).toBe('hello');
	});

	it('handles multiple callbacks in the correct order', () => {
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.providers.displayMutations.registerMutationCallback((text: string) => `_${text}_`);
		reader.providers.displayMutations.registerMutationCallback((text: string) => text.replace(/O/g, '0'));
		const result = reader.providers.displayMutations.applyMutations('hello');
		expect(result).toBe('_HELL0_');
	});
});
