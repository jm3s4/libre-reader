import { type KeyboardShortcut, type LibreReader, type SettingsFieldCustom, definePlugin } from '@libre-reader/core';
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

const DEFAULT_SHORTCUTS_SETTINGS = [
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
	tab: 'keyboard Shortcuts',
})) satisfies SettingsFieldCustom<string>[];

export default definePlugin('keyboard-shortcuts', (reader) => {
	setupSettings(reader);
	updateShortcuts(reader);

	reader.eventManager.on('provider:settings:update', () => updateShortcuts(reader));
});

function setupSettings({ api }: LibreReader) {
	for (const field of DEFAULT_SHORTCUTS_SETTINGS) {
		api.settings?.addField(field);
	}
}

function updateShortcuts({ api }: LibreReader) {
	api.keyboardShortcuts?.clearShortcuts();

	const shortcutsSettings = (api.settings
		?.getFields()
		.filter((field) => field.metadata?.scope === 'keyboard-shortcuts') ?? []) as SettingsFieldCustom<string>[];

	for (const field of shortcutsSettings) {
		api.keyboardShortcuts?.bindShortcut({
			key: field.value,
			name: field.metadata?.cmdName as KeyboardShortcut['name'],
			cmd: field.metadata?.cmd as KeyboardShortcut['cmd'],
		});
	}
}
