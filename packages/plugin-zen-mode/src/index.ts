import { type LibreReader, createPluginEvent, definePlugin } from 'librereader';

type PluginConfig = {
	mountElement: HTMLElement;
};

export default definePlugin<PluginConfig>((reader, config) => {
	if (typeof window === 'undefined') {
		return;
	}

	const element = config?.mountElement ?? document?.body;

	reader.providers.interfaceControls?.addControl({
		id: 'toggle-zen-mode',
		type: 'toggle',
		position: 'right',
		icon: 'noto-v1:letter-z',
		tooltip: 'Toggle Zen Mode',
		onClick: () => handleZenModeChange(reader, element),
	});

	reader.providers.shortcuts?.addKeyboardShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenModeChange(reader, element),
	});
});

function handleZenModeChange(reader: LibreReader, element: HTMLElement) {
	if (document.fullscreenElement) {
		document.exitFullscreen();
		reader.dispatchEvent(createPluginEvent<boolean>('zenModeChange', { detail: false }));
	} else {
		element.requestFullscreen();
		reader.dispatchEvent(createPluginEvent<boolean>('zenModeChange', { detail: true }));
	}
}
