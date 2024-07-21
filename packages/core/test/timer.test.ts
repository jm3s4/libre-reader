import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calculateWaitTimeInMs, libreReaderTimer } from '../src/timer.ts';
import { createMockReader } from './__mocks__/reader.ts';
import { createMockWPC } from './__mocks__/wpc.ts';
import { createMockWPM } from './__mocks__/wpm.ts';

describe('timer', () => {
	beforeEach(() => {
		vi.useFakeTimers({ shouldAdvanceTime: true });
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.clearAllTimers();
	});

	describe('calculateWaitTimeInMs', () => {
		it('calculates correct wait time for 60 WPM and 1 WPC', () => {
			const result = calculateWaitTimeInMs(60, 1);
			expect(result).toBe(1000);
		});

		it('calculates correct wait time for 300 WPM and 1 WPC', () => {
			const result = calculateWaitTimeInMs(300, 1);
			expect(result).toBe(200);
		});

		it('calculates correct wait time for 60 WPM and 2 WPC', () => {
			const result = calculateWaitTimeInMs(60, 2);
			expect(result).toBe(2000);
		});

		it('handles decimal values correctly', () => {
			const result = calculateWaitTimeInMs(120.5, 1.5);
			expect(result).toBeCloseTo(746.89, 2);
		});

		it('handles very low WPM values', () => {
			const result = calculateWaitTimeInMs(1, 1);
			expect(result).toBe(60000); // 1 minute
		});

		it('handles very high WPM values', () => {
			const result = calculateWaitTimeInMs(1000, 1);
			expect(result).toBe(60); // 60 milliseconds
		});
	});

	describe('libreReaderTimer', () => {
		it('resolves after the correct wait time', async () => {
			const reader = await createMockReader();
			reader.settings.addEntry(createMockWPM(60));
			reader.settings.addEntry(createMockWPC(1));

			const timerPromise = libreReaderTimer(reader);

			await vi.advanceTimersByTimeAsync(999);
			expect(vi.getTimerCount()).toBe(1);

			await vi.advanceTimersByTimeAsync(1);
			expect(vi.getTimerCount()).toBe(0);

			await timerPromise;
		});

		it('applies multiple timer mutations', async () => {
			const reader = await createMockReader();
			reader.settings.addEntry(createMockWPM(60));
			reader.settings.addEntry(createMockWPC(1));
			reader.providers.timerMutations.registerMutationCallback((time: number) => time * 2);
			reader.providers.timerMutations.registerMutationCallback((time: number) => time + 500);

			const timerPromise = libreReaderTimer(reader);

			await vi.advanceTimersByTimeAsync(2499);
			expect(vi.getTimerCount()).toBe(1);

			await vi.advanceTimersByTimeAsync(1);
			expect(vi.getTimerCount()).toBe(0);

			await timerPromise;
		});

		it('handles zero wait time correctly', async () => {
			const reader = await createMockReader();
			reader.settings.addEntry(createMockWPM(60));
			reader.settings.addEntry(createMockWPC(1));
			reader.providers.timerMutations.registerMutationCallback(() => 0);

			const timerPromise = libreReaderTimer(reader);

			await vi.runAllTimersAsync();
			await timerPromise;

			expect(vi.getTimerCount()).toBe(0);
		});

		it('handles negative wait time by using 0', async () => {
			const reader = await createMockReader();
			reader.settings.addEntry(createMockWPM(60));
			reader.settings.addEntry(createMockWPC(1));
			reader.providers.timerMutations.registerMutationCallback(() => -1000);

			const timerPromise = libreReaderTimer(reader);

			await vi.runAllTimersAsync();
			await timerPromise;

			expect(vi.getTimerCount()).toBe(0);
		});
	});
});
