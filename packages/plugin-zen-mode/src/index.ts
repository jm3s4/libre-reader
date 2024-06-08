import { definePlugin } from 'librereader';
import { hasWindow } from 'std-env';

type PluginConfig = {
	focusElement: HTMLElement;
};

export default definePlugin<PluginConfig>((reader, config) => {
	if (!hasWindow) {
		return;
	}

	const element = config?.focusElement ?? document.body;

	reader.registry.interfaceControls?.addControl({
		position: 'right',
		control: {
			id: 'controlToggleZenMode',
			text: 'Zen Mode',
			runFn: () => handleZenMode(element),
		},
	});

	reader.registry.shortcuts?.addKeyboardShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenMode(element),
	});
});

function handleZenMode(element: HTMLElement) {
	if (document.fullscreenElement) {
		document.exitFullscreen();
	} else {
		element.requestFullscreen();
	}
}
