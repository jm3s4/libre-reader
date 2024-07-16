import type { ILibreReaderPluginDependencies } from '@libre-reader/core';

export function goBackward({ pause, goBackward }: ILibreReaderPluginDependencies) {
	pause();
	goBackward();
}
