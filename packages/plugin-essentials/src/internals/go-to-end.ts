import type { LibreReader } from '@libre-reader/core';

export function goToEnd(reader: LibreReader) {
	reader.pause();
	reader.goToEnd();
}
