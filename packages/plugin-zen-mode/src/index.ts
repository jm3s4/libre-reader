import { definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: Element | null | undefined;
};

export default definePlugin<PluginConfig>((reader, config) => {
	const element = config?.fullscreenElement ?? document?.body;

	const handleZenModeChange = () => {
		if (document.fullscreenElement) {
			document.exitFullscreen();
			reader.events.emit('plugin:zenMode:change', false);
		} else {
			element.requestFullscreen();
			reader.events.emit('plugin:zenMode:change', true);
		}
	};

	reader.providers.keyBindings.bind({
		id: 'toggle-zen-mode',
		key: 'z',
		name: 'Toggle Zen Mode',
		command: () => handleZenModeChange(),
	});

	reader.providers.controls.add({
		id: 'control-zen-mode',
		type: 'button',
		position: 'right',
		icon: 'noto-v1:letter-z',
		hint: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(),
	});

	reader.events.on('play:finish', () => {
		if (document.fullscreenElement) {
			setTimeout(() => document.exitFullscreen(), 500);
		}
	});
});
