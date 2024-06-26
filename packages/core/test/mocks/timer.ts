import type { LibreReaderTimer } from '../../src/timer.ts';

/**
 * Creates a mock implementation of the LibreReaderTimer with a base wait
 * time of 0 to enable immediate resolution of wait times.
 *
 * @return A promise that resolves immediately.
 */
// biome-ignore lint/nursery/noUnusedFunctionParameters: <explanation>
// biome-ignore lint/correctness/noUnusedVariables: <explanation>
export const mockLibreReaderTimer: LibreReaderTimer = ({ wpm, wpc }) => {
	return new Promise((resolve) => setTimeout(resolve, 0));
};
