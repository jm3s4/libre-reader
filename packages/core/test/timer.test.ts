import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { type LibreReader, createReader } from '../src/reader.ts';
import type { SettingsEntry } from '../src/settings.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { calculateWaitTimeInMs, libreReaderTimer } from '../src/timer.ts';
import { createMockStorage } from './__mocks__/storage.ts';
import { createMockWPC } from './__mocks__/wpc.ts';
import { createMockWPM } from './__mocks__/wpm.ts';

describe('timer', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;

	beforeAll(async () => {
		vi.useFakeTimers({ shouldAdvanceTime: true });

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

	it('should calculate correct wait time for given WPM and WPC', () => {
		expect(calculateWaitTimeInMs(300, 1)).toBe(200);
		expect(calculateWaitTimeInMs(60, 1)).toBe(1000);
		expect(calculateWaitTimeInMs(300, 2)).toBe(400);
		expect(calculateWaitTimeInMs(60, 2)).toBe(2000);
	});

	it('should handle extreme values', () => {
		expect(calculateWaitTimeInMs(1, 1)).toBe(60000);
		expect(calculateWaitTimeInMs(1000, 1)).toBe(60);
		expect(calculateWaitTimeInMs(1, 10)).toBe(600000);
	});

	it('should resolve after the calculated time', async () => {
		const timerPromise = libreReaderTimer({ context: reader.context, timerMutations: reader.timerMutations });

		vi.advanceTimersByTime(199);
		expect(vi.getTimerCount()).toBe(1);

		vi.advanceTimersByTime(1);
		expect(vi.getTimerCount()).toBe(0);

		await expect(timerPromise).resolves.toBeUndefined();
	});

	it('should use different wait times for different WPM and WPC combinations', async () => {
		const reader1 = await createReader({
			inject: {
				storage: mockStorage,
			},
		});
		await reader1.settings.addEntry(createMockWPM());
		await reader1.settings.addEntry(createMockWPC());
		const timer1 = libreReaderTimer({ context: reader1.context, timerMutations: reader1.timerMutations });

		const reader2 = await createReader({
			inject: {
				storage: mockStorage,
			},
		});
		await reader2.settings.addEntry({ ...createMockWPM(), value: 60 } as SettingsEntry);
		await reader2.settings.addEntry({ ...createMockWPC(), value: 2 } as SettingsEntry);
		const timer2 = libreReaderTimer({ context: reader2.context, timerMutations: reader2.timerMutations });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(200);
		await expect(timer1).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // timer2 should still be running

		vi.advanceTimersByTime(1800);
		await expect(timer2).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('should handle extreme values', async () => {
		const slowReader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});
		await slowReader.settings.addEntry({ ...createMockWPM(), value: 1 } as SettingsEntry);
		await slowReader.settings.addEntry({ ...createMockWPC(), value: 1 } as SettingsEntry);
		const slowTimer = libreReaderTimer({ context: slowReader.context, timerMutations: slowReader.timerMutations });

		const fastReader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});
		await fastReader.settings.addEntry({ ...createMockWPM(), value: 1000 } as SettingsEntry);
		await fastReader.settings.addEntry({ ...createMockWPC(), value: 1 } as SettingsEntry);
		const fastTimer = libreReaderTimer({ context: fastReader.context, timerMutations: fastReader.timerMutations });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(60);
		await expect(fastTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // slowTimer should still be running

		vi.advanceTimersByTime(59940);
		await expect(slowTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('should apply timer mutations if provided', async () => {
		reader.timerMutations.registerMutationCallback((time: number) => time * 2);

		const timerPromise = libreReaderTimer({ context: reader.context, timerMutations: reader.timerMutations });

		vi.advanceTimersByTime(399);
		expect(vi.getTimerCount()).toBe(1);

		vi.advanceTimersByTime(1);
		expect(vi.getTimerCount()).toBe(0);
		await expect(timerPromise).resolves.toBeUndefined();
	});
});
