import { type Reader, definePlugin } from 'librereader';
import { hasWindow } from 'std-env';

type PluginConfig = {
	focusElement: HTMLElement;
};

export default definePlugin<PluginConfig>((reader, config) => {
	if (!hasWindow) {
		return;
	}

	const element = config?.focusElement ?? document.body;

	reader.providers.interfaceControls
		?.addControl({
			id: 'controlToggleZenMode',
			position: 'right',
			text: 'Zen Mode',
			runFn: () => handleZenMode(reader, element),
		})
		.before('controlToggleRepeat');

	reader.providers.shortcuts?.addKeyboardShortcut({
		key: 'z',
		name: 'Toggle Zen Mode',
		runFn: () => handleZenMode(reader, element),
	});
});

function handleZenMode(reader: Reader, element: HTMLElement) {
	if (document.fullscreenElement) {
		document.exitFullscreen();
		reader.emit('zenMode', false);
	} else {
		element.requestFullscreen();
		reader.emit('zenMode', true);
	}
}
