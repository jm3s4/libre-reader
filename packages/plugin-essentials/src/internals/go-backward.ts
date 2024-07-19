import type { LibreReader } from '@libre-reader/core';

export function goBackward({ pause, goBackward }: LibreReader) {
	pause();
	goBackward();
}
