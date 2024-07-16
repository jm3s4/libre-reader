import type { ILibreReaderPluginDependencies } from '@libre-reader/core';

export function goForward({ pause, goForward }: ILibreReaderPluginDependencies) {
	pause();
	goForward();
}
