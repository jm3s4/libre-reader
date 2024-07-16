import { definePlugin } from '@libre-reader/core';

type PluginConfig = {
	fullscreenElement: Element | null | undefined;
};

export default definePlugin<PluginConfig>((deps, config) => {
	const element = config?.fullscreenElement ?? document?.body;

	const handleZenModeChange = () => {
		if (document.fullscreenElement) {
			document.exitFullscreen();
			deps.hooks.emit('plugin:zenMode:change', false);
		} else {
			element.requestFullscreen();
			deps.hooks.emit('plugin:zenMode:change', true);
		}
	};

	deps.keyBindings.bind({
		id: 'toggle-zen-mode',
		key: 'z',
		name: 'Toggle Zen Mode',
		command: () => handleZenModeChange(),
	});

	deps.controls.add({
		id: 'control-zen-mode',
		type: 'button',
		position: 'right',
		icon: 'noto-v1:letter-z',
		hint: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(),
	});

	deps.hooks.on('play:finish', () => {
		if (document.fullscreenElement) {
			setTimeout(() => document.exitFullscreen(), 500);
		}
	});
});
