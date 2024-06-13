import { type LibreReader, definePlugin } from 'librereader';

type PluginConfig = {
	mountElement: HTMLElement;
};

export default definePlugin<PluginConfig>('zen-mode', (reader, config) => {
	if (typeof document === 'undefined') {
		throw new Error('The plugin "zen-mode" requires the document to be available.');
	}

	const shortcutsProvider = reader.providers.shortcuts;
	const interfaceControlsProvider = reader.providers.interfaceControls;

	if (!shortcutsProvider) {
		throw new Error('The plugin "zen-mode" requires the provider "shortcuts" to be registered.');
	}

	if (!interfaceControlsProvider) {
		throw new Error('The plugin "zen-mode" requires the provider "interfaceControls" to be registered.');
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
