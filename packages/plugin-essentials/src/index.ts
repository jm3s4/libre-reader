import { definePlugin } from '@libre-reader/core';
import { setupControls } from './setup-controls.ts';
import { setupKeyBindings } from './setup-keybindings.ts';
import { setupSettings } from './setup-settings.ts';

export default definePlugin('essentials', async (reader) => {
	await setupSettings(reader);
	setupKeyBindings(reader);
	setupControls(reader);
});
