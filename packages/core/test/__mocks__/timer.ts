import type { LibreReaderTimer } from '../../src/timer.ts';

export const createMockTimer: LibreReaderTimer = (_reader) => {
	return new Promise((resolve) => setTimeout(resolve, 0));
};
