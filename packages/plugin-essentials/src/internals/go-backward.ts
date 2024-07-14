import type { LibreReader } from '@libre-reader/core';

export function goBackward(reader: LibreReader) {
	reader.pause();
	reader.goBackwardward();
}
