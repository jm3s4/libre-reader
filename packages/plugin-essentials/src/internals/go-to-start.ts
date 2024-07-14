import type { LibreReader } from '@libre-reader/core';

export function goToStart(reader: LibreReader) {
	reader.pause();
	reader.goToStart();
}
