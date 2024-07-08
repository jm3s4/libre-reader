import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { LibreReaderProviderAPI } from '../src/providers/provider.ts';
import type { LibreReader } from '../src/reader.ts';
import { calculateWaitTimeInMs, libreReaderTimer } from '../src/timer.ts';

describe('LibreReaderTimer', () => {
	beforeAll(() => {
		vi.useFakeTimers();
	});

	describe('calculateWaitTimeInMs', () => {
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
	});

	describe('libreReaderTimer', () => {
		it('should resolve after the calculated time', async () => {
			const mockReader: Partial<LibreReader> = {
				wpm: 300,
				wpc: 1,
				api: {},
			};

			const timerPromise = libreReaderTimer({ reader: mockReader as LibreReader });

			vi.advanceTimersByTime(199);
			expect(vi.getTimerCount()).toBe(1);

			vi.advanceTimersByTime(1);
			expect(vi.getTimerCount()).toBe(0);
			await expect(timerPromise).resolves.toBeUndefined();
		});
	});

	it('should use different wait times for different WPM and WPC combinations', async () => {
		const mockReader1: Partial<LibreReader> = { wpm: 300, wpc: 1, api: {} };
		const mockReader2: Partial<LibreReader> = { wpm: 60, wpc: 2, api: {} };
		const timer1 = libreReaderTimer({ reader: mockReader1 as LibreReader });
		const timer2 = libreReaderTimer({ reader: mockReader2 as LibreReader });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(200);
		await expect(timer1).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // timer2 should still be running

		vi.advanceTimersByTime(1800);
		await expect(timer2).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('should handle extreme values', async () => {
		const mockSlowReader: Partial<LibreReader> = { wpm: 1, wpc: 1, api: {} };
		const mockFastReader: Partial<LibreReader> = { wpm: 1000, wpc: 1, api: {} };
		const slowTimer = libreReaderTimer({ reader: mockSlowReader as LibreReader });
		const fastTimer = libreReaderTimer({ reader: mockFastReader as LibreReader });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(60);
		await expect(fastTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // slowTimer should still be running

		vi.advanceTimersByTime(59940);
		await expect(slowTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('should apply timer mutations if provided', async () => {
		const mockReader: Partial<LibreReader> = {
			wpm: 300,
			wpc: 1,
			api: {
				timerMutations: {
					applyMutations: (baseTime: number) => baseTime * 2,
				} as LibreReaderProviderAPI['timerMutations'],
			},
		};

		const timerPromise = libreReaderTimer({ reader: mockReader as LibreReader });

		vi.advanceTimersByTime(399);
		expect(vi.getTimerCount()).toBe(1);

		vi.advanceTimersByTime(1);
		expect(vi.getTimerCount()).toBe(0);
		await expect(timerPromise).resolves.toBeUndefined();
	});
});
