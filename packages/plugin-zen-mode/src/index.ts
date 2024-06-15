import consola from 'consola';
import { type LibreReader, definePlugin } from 'librereader';

type PluginConfig = {
	mountElement: HTMLElement;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	const shortcutsProvider = reader.providers.shortcuts;
	const interfaceControlsProvider = reader.providers.interfaceControls;

	if (!shortcutsProvider) {
		consola.error('The plugin "zen-mode" requires the provider "shortcuts" to be registered.');
		return;
	}

	if (!interfaceControlsProvider) {
		consola.error('The plugin "zen-mode" requires the provider "interfaceControls" to be registered.');
		return;
	}

	const element = config?.mountElement ?? document?.body;

	shortcutsProvider.addKeyboardShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenModeChange(reader, element),
	});

	interfaceControlsProvider.addControl({
		id: 'toggle-zen-mode',
		type: 'toggle',
		variant: 'default',
		position: 'right',
		icon: 'noto-v1:letter-z',
		tooltip: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});

	return () => {
		shortcutsProvider.removeKeyboardShortcut('z');
		interfaceControlsProvider.removeControl('toggle-zen-mode');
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
