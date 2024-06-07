import type { Reader } from 'lectora';
import { hasWindow } from 'std-env';
import type { PluginShortcutsConfig } from './types.ts';

export function setupMouseShortcuts(reader: Reader, config?: PluginShortcutsConfig) {
	if (!hasWindow) {
		return;
	}

	window.addEventListener('wheel', (event) => handleWheel(event, reader, config));
}

export function teardownMouseShortcuts(reader: Reader, config?: PluginShortcutsConfig) {
	if (!hasWindow) {
		return;
	}

	window.removeEventListener('wheel', (event) => handleWheel(event, reader, config));
}

function handleWheel(event: WheelEvent, reader: Reader, config?: PluginShortcutsConfig) {
	const delta = Math.sign(event.deltaY);

	if (config?.isScrollInverted) {
		delta > 0 ? reader.prev() : reader.next();
	} else {
		delta > 0 ? reader.next() : reader.prev();
	}
}
