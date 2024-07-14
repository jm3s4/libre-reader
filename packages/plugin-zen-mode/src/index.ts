import { type LibreReader, definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: Element | null | undefined;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	const element = config?.fullscreenElement ?? document?.body;

	reader.api.keyBindings.add({
		id: 'toggle-zen-mode',
		key: 'z',
		name: 'Toggle Zen Mode',
		command: () => handleZenModeChange(reader, element),
	});

	reader.api.controls.addControl({
		id: 'control-zen-mode',
		type: 'button',
		position: 'right',
		icon: 'noto-v1:letter-z',
		hint: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});

	reader.on('play:finish', () => {
		if (document.fullscreenElement) {
			setTimeout(() => exitFullscreen(), 500);
		}
	});
});

function handleZenModeChange(reader: LibreReader, element: Element) {
	if (document.fullscreenElement) {
		exitFullscreen();
		reader.emit('plugin:zenMode:change', false);
	} else {
		enterFullscreen(element);
		reader.emit('plugin:zenMode:change', true);
	}
}

function enterFullscreen(element: Element) {
	element.requestFullscreen();
}

function exitFullscreen() {
	document.exitFullscreen();
}
