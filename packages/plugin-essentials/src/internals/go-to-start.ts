import type { ILibreReaderPluginDependencies } from '@libre-reader/core';

export function goToStart({ pause, goToStart }: ILibreReaderPluginDependencies) {
	pause();
	goToStart();
}
