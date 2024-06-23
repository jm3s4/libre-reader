import { beforeAll, describe, expect, it, vi } from 'vitest';
import { calculateBaseWaitTime, defaultLibreReaderTimer } from '../src/timer';

describe('LibreReaderTimer', () => {
	beforeAll(() => {
		vi.useFakeTimers();
	});

	describe('calculateBaseWaitTime', () => {
		it('should calculate correct wait time for given WPM and WPC', () => {
			expect(calculateBaseWaitTime(300, 1)).toBe(200);
			expect(calculateBaseWaitTime(60, 1)).toBe(1000);
			expect(calculateBaseWaitTime(300, 2)).toBe(400);
			expect(calculateBaseWaitTime(60, 2)).toBe(2000);
		});

		it('should handle extreme values', () => {
			expect(calculateBaseWaitTime(1, 1)).toBe(60000);
			expect(calculateBaseWaitTime(1000, 1)).toBe(60);
			expect(calculateBaseWaitTime(1, 10)).toBe(600000);
		});
	});

	describe('defaultLibreReaderTimer', () => {
		it('should resolve after the calculated time', async () => {
			const timerPromise = defaultLibreReaderTimer({ wpm: 300, wpc: 1 });

			vi.advanceTimersByTime(199);
			expect(vi.getTimerCount()).toBe(1);

			vi.advanceTimersByTime(1);
			expect(vi.getTimerCount()).toBe(0);
			await expect(timerPromise).resolves.toBeUndefined();
		});
	});

	it('should use different wait times for different WPM and WPC combinations', async () => {
		const timer1 = defaultLibreReaderTimer({ wpm: 300, wpc: 1 });
		const timer2 = defaultLibreReaderTimer({ wpm: 60, wpc: 2 });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(200);
		await expect(timer1).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // timer2 should still be running

		vi.advanceTimersByTime(1800);
		await expect(timer2).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});

	it('should handle extreme values', async () => {
		const slowTimer = defaultLibreReaderTimer({ wpm: 1, wpc: 1 });
		const fastTimer = defaultLibreReaderTimer({ wpm: 1000, wpc: 1 });

		expect(vi.getTimerCount()).toBe(2);

		vi.advanceTimersByTime(60);
		await expect(fastTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(1); // slowTimer should still be running

		vi.advanceTimersByTime(59940);
		await expect(slowTimer).resolves.toBeUndefined();
		expect(vi.getTimerCount()).toBe(0);
	});
});
