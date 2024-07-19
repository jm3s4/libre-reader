import type { LibreReader } from '@libre-reader/core';

export function goForward({ pause, goForward }: LibreReader) {
	pause();
	goForward();
}
