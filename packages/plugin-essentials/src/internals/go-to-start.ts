import type { LibreReader } from '@libre-reader/core';

export function goToStart({ pause, goToStart }: LibreReader) {
	pause();
	goToStart();
}
