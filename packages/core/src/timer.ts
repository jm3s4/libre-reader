import type { ILibreReaderContext } from './context.ts';
import type { ILibreReaderTimerMutations } from './mutations-timer.ts';

/**
 * Defines the interface for the timer used by LibreReader. The timer is responsible
 * for defining the wait time between each node in the reader play loop.
 *
 * @remark A custom timer can be injected into the reader to customize the wait time behavior.
 */
export type LibreReaderTimer = (options: {
	context: ILibreReaderContext;
	timerMutations: ILibreReaderTimerMutations;
}) => Promise<void>;

/**
 * Creates a default timer for LibreReader that implements a wait time based on the WPM and WPC
 * and enables plugins to modify wait times through the `timerMutations` provider.
 *
 * @param reader The LibreReader instance.
 * @return A promise that resolves after a certain period of time.
 */
export const libreReaderTimer: LibreReaderTimer = ({ context, timerMutations }) => {
	const baseWaitTimeInMs = calculateWaitTimeInMs(context.wordsPerMinute, context.wordsPerCycle);
	const waitTimeInMs = timerMutations.applyMutations(baseWaitTimeInMs) ?? baseWaitTimeInMs;
	return new Promise((resolve) => setTimeout(resolve, waitTimeInMs));
};

/**
 * Calculates the wait time for the reader based on words per minute and words per cycle.
 *
 * @param wpm Words per minute
 * @param wpc Words per cycle
 * @return The calculated wait time between each cycle in milliseconds
 */
export function calculateWaitTimeInMs(wpm: number, wpc: number) {
	const minutesPerCycle = wpc / wpm;
	const secondsPerCycle = minutesPerCycle * 60;
	const millisecondsPerCycle = secondsPerCycle * 1000;

	return millisecondsPerCycle;
}
