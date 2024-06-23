import { type Mocked, vi } from 'vitest';
import type { LibreReaderContext } from '../../src/context.ts';

export const createMockContext = (): Mocked<LibreReaderContext> =>
	({
		state: {
			nodesList: new Map(),
			checkpoint: 0,
			isFinished: true,
			isPlaying: false,
			isRepeating: false,
			hasLoadedFirstNodes: false,
			hasLoadedAllNodes: false,
		},
		wpm: 300,
		wpc: 1,
		firstNode: undefined,
		lastNode: undefined,
		currentNode: undefined,
		currentValue: '',
		update: vi.fn(),
		reset: vi.fn(),
	}) as unknown as Mocked<LibreReaderContext>;
