import { type Mocked, vi } from 'vitest';
import type { LibreReaderParsedNode, LibreReaderParser } from '../../src';

export const createMockParser = (nodes: LibreReaderParsedNode[] = []) =>
	({
		getNode: vi.fn(function* () {
			yield* nodes;
		}),
	}) as unknown as Mocked<LibreReaderParser>;
