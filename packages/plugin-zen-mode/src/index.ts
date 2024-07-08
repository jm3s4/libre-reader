import { type LibreReader, type SettingsFieldCustom, definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: Element | null | undefined;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	const { controls } = reader.api;

	const element = config?.fullscreenElement ?? document?.body;

	reader.emit('plugin:keyboard-shortcuts:add', {
		type: 'custom',
		id: 'ks-zen-mode',
		label: 'Toggle Zen Mode',
		value: 'z',
		metadata: {
			scope: 'keyboard-shortcuts',
			cmdName: 'Toggle Zen Mode',
			cmd: (reader: LibreReader) => handleZenModeChange(reader, element),
		},
	} as SettingsFieldCustom);

	controls?.addControl({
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
