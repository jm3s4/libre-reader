import { type LibreReader, definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: HTMLElement | undefined | null;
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
		type: 'toggle',
		variant: 'default',
		position: 'right',
		icon: 'noto-v1:letter-z',
		tooltip: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});
});

function handleZenModeChange(reader: LibreReader, element: HTMLElement) {
	if (document.fullscreenElement) {
		document.exitFullscreen();
		reader.eventManager.emit('plugin:zenMode:change', false);
	} else {
		element.requestFullscreen();
		reader.eventManager.emit('plugin:zenMode:change', true);
	}
}
