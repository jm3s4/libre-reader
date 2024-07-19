import type { LibreReader } from '@libre-reader/core';

export function goToEnd({ pause, goToEnd }: LibreReader) {
	pause();
	goToEnd();
}
