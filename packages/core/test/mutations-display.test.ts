import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

describe('displayMutations', () => {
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

	it('should register a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		reader.displayMutations.registerMutationCallback(callback);
		expect(reader.displayMutations.mutationCallbacks).toContain(callback);
	});

	it('should unregister a mutation callback', () => {
		const callback = (text: string) => text.toUpperCase();
		reader.displayMutations.registerMutationCallback(callback);
		reader.displayMutations.unregisterMutationCallback(callback);
		expect(reader.displayMutations.mutationCallbacks).not.toContain(callback);
	});

	it('should clear all mutation callbacks', () => {
		reader.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.displayMutations.registerMutationCallback((text: string) => text.toLowerCase());
		reader.displayMutations.clearMutationCallbacks();
		expect(reader.displayMutations.mutationCallbacks).toHaveLength(0);
	});

	it('should apply mutations through registered callbacks', () => {
		reader.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.displayMutations.registerMutationCallback((text: string) => text.replace(/\s/g, '_'));
		reader.displayMutations.registerMutationCallback((text: string) => `${text} 😀`);
		const result = reader.displayMutations.applyMutations('hello world');
		expect(result).toBe('HELLO_WORLD 😀');
	});

	it('should trim input text when applying mutations', () => {
		reader.displayMutations.registerMutationCallback((text: string) => `[${text}]`);
		const result = reader.displayMutations.applyMutations('  hello  ');
		expect(result).toBe('[hello]');
	});

	it('should return the original text if no callbacks are registered', () => {
		const result = reader.displayMutations.applyMutations('hello');
		expect(result).toBe('hello');
	});

	it('should handle multiple callbacks in the correct order', () => {
		reader.displayMutations.registerMutationCallback((text: string) => text.toUpperCase());
		reader.displayMutations.registerMutationCallback((text: string) => `_${text}_`);
		reader.displayMutations.registerMutationCallback((text: string) => text.replace(/O/g, '0'));
		const result = reader.displayMutations.applyMutations('hello');
		expect(result).toBe('_HELL0_');
	});
});
