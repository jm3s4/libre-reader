import type { ILibreReaderPluginDependencies } from '@libre-reader/core';

export function goToEnd({ pause, goToEnd }: ILibreReaderPluginDependencies) {
	pause();
	goToEnd();
}
