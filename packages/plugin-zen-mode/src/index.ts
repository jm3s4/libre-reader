import consola from 'consola';
import { definePlugin, type LibreReader } from 'librereader';

type PluginConfig = {
	mountElement: HTMLElement;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	const { shortcuts: providerShortcuts, controls: providerControls } = reader.providers;

	if (!providerShortcuts) {
		consola.error('The plugin "zen-mode" requires the provider "shortcuts" to be registered.');
		return;
	}

	if (!providerControls) {
		consola.error('The plugin "zen-mode" requires the provider "interfaceControls" to be registered.');
		return;
	}

	const element = config?.mountElement ?? document?.body;

	providerShortcuts.addShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenModeChange(reader, element),
	});

	providerControls.addControl({
		id: 'control-zen-mode',
		type: 'toggle',
		variant: 'default',
		position: 'right',
		icon: 'noto-v1:letter-z',
		tooltip: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});

	return () => {
		providerShortcuts.removeShortcut('z');
		providerControls.removeControl('toggle-zen-mode');
	};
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
