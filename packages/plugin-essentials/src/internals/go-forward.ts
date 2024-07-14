import type { LibreReader } from '@libre-reader/core';

export function goForward(reader: LibreReader) {
	reader.pause();
	reader.goForward();
}
