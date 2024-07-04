import { type LibreReader, definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: Element | null | undefined;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	const { keyboardShortcuts, controls } = reader.api;

	const element = config?.fullscreenElement ?? document?.body;

	keyboardShortcuts?.bindShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenModeChange(reader, element),
	});

	controls?.addControl({
		id: 'control-zen-mode',
		type: 'button',
		position: 'right',
		icon: 'noto-v1:letter-z',
		hint: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});

	reader.eventManager.on('finish', () => {
		if (document.fullscreenElement) {
			exitFullscreen();
		}
	});
});

function handleZenModeChange(reader: LibreReader, element: Element) {
	if (document.fullscreenElement) {
		exitFullscreen();
		reader.eventManager.emit('plugin:zenMode:change', false);
	} else {
		enterFullscreen(element);
		reader.eventManager.emit('plugin:zenMode:change', true);
	}
}

function enterFullscreen(element: Element) {
	element.requestFullscreen();
}

function exitFullscreen() {
	document.exitFullscreen();
}
