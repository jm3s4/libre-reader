import type { LibreReaderTimer } from '../../src/timer.ts';

// biome-ignore lint/nursery/noUnusedFunctionParameters: <explanation>
// biome-ignore lint/correctness/noUnusedVariables: <explanation>
export const createMockTimer: LibreReaderTimer = ({ context: { wordsPerCycle, wordsPerMinute }, timerMutations }) => {
	return new Promise((resolve) => setTimeout(resolve, 0));
};
