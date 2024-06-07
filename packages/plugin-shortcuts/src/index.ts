import { definePlugin } from 'lectora';
import { setupKeyboardShortcuts, teardownKeyboardShortcuts } from './keyboard.ts';
import { setupMouseShortcuts, teardownMouseShortcuts } from './mouse.ts';
import type { PluginShortcutsConfig } from './types.ts';

export default definePlugin<PluginShortcutsConfig>(
	(reader, config) => {
		setupKeyboardShortcuts(reader);
		setupMouseShortcuts(reader, config);
	},
	(reader, config) => {
		teardownKeyboardShortcuts();
		teardownMouseShortcuts(reader, config);
	},
);
