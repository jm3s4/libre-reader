import { type KeyboardShortcut, type LibreReader, type SettingsFieldCustom, definePlugin } from '@libre-reader/core';
import { handleOnMount } from './handle-onmount.ts';
import { handleRender } from './handle-render.ts';
import { GO_BACKWARD } from './shortcuts/go-backward.ts';
import { GO_FORWARD } from './shortcuts/go-forward.ts';
import { GO_TO_END } from './shortcuts/go-to-end.ts';
import { GO_TO_START } from './shortcuts/go-to-start.ts';
import { PAUSE } from './shortcuts/pause.ts';
import { TOGGLE_PLAY } from './shortcuts/toggle-play.ts';
import { WPC_DECREASE } from './shortcuts/wpc-decrease.ts';
import { WPC_INCREASE } from './shortcuts/wpc-increase.ts';
import { WPM_DECREASE } from './shortcuts/wpm-decrease.ts';
import { WPM_INCREASE } from './shortcuts/wpm-increase.ts';

const shortcutsSettings = [
	TOGGLE_PLAY,
	PAUSE,
	GO_TO_START,
	GO_TO_END,
	GO_BACKWARD,
	GO_FORWARD,
	WPM_DECREASE,
	WPM_INCREASE,
	WPC_DECREASE,
	WPC_INCREASE,
].map((field) => ({
	...field,
	tab: 'Keyboard Shortcuts',
})) satisfies SettingsFieldCustom<string>[];

export default definePlugin('keyboard-shortcuts', (reader) => {
	updateSettings(reader);
	updateShortcuts(reader);

	reader.on('provider:settings:update', () => updateShortcuts(reader));

	reader.on('plugin:keyboard-shortcuts:add', (field: SettingsFieldCustom<string>) => {
		shortcutsSettings.push({
			...field,
			tab: field.tab ?? 'Keyboard Shortcuts',
			render(reader: LibreReader) {
				return handleRender({ reader, field: this });
			},
			onMount(reader: LibreReader, element: HTMLElement) {
				handleOnMount({ reader, element, field: this });
			},
		});

		updateSettings(reader);
	});
});

function updateSettings(reader: LibreReader) {
	for (const field of shortcutsSettings) {
		if (reader.settings.getField(field.id)) {
			continue;
		}

		reader.settings.addField(field);
	}
}

function updateShortcuts(reader: LibreReader) {
	reader.api.keyboardShortcuts?.clearShortcuts();

	const shortcutsSettings = (reader.settings
		?.getFields()
		.filter((field) => field.metadata?.scope === 'keyboard-shortcuts') ?? []) as SettingsFieldCustom<string>[];

	for (const field of shortcutsSettings) {
		reader.api.keyboardShortcuts?.bindShortcut({
			key: field.value,
			name: field.metadata?.cmdName as KeyboardShortcut['name'],
			cmd: field.metadata?.cmd as KeyboardShortcut['cmd'],
		});
	}
}
