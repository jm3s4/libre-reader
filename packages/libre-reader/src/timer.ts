/**
 * Defines the interface for the timer used by LibreReader. The timer is responsible
 * for defining the wait time between each node in the reader play loop.
 *
 * @remark A custom timer can be injected into the reader to customize the wait time behavior.
 */
export type LibreReaderTimer = (options: { wpm: number; wpc: number }) => Promise<void>;

/**
 * Creates a default timer for LibreReader that implements base wait time
 * and enables plugins to modify wait times.
 *
 * @param reader The LibreReader instance.
 * @return A promise that resolves after a certain period of time.
 */
export const defaultLibreReaderTimer: LibreReaderTimer = ({ wpm, wpc }) => {
	return new Promise((resolve) => setTimeout(resolve, calculateBaseWaitTime(wpm, wpc)));
};

/**
 * Calculate the wait time for the reader based on words per minute and words per cycle.
 *
 * @param wpm Words per minute
 * @param wpc Words per cycle
 * @return The calculated base wait time in milliseconds
 */
export function calculateBaseWaitTime(wpm: number, wpc: number) {
	const baseWaitTimeInMs = (60 / wpm) * 1000 * wpc;
	return baseWaitTimeInMs;
}
