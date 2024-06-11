import { type LibreReader, createPluginEvent } from 'librereader';
import { definePlugin } from 'librereader/plugins';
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
			id: 'toggle-zen-mode',
			type: 'toggle',
			position: 'right',
			text: 'Zen Mode',
			onClick: () => handleZenModeChange(reader, element),
		})
		.before('toggle-repeat');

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
