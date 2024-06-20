import type { LibreReader } from '../reader.ts';
import type { ProviderActions } from './provider-actions.ts';
import type { ProviderControls } from './provider-controls.ts';
import type { ProviderDisplay } from './provider-display.ts';
import type { ProviderPlayState } from './provider-play-state.ts';
import type { ProviderPluginParameters } from './provider-plugin-parameters.ts';
import type { ProviderShortcuts } from './provider-shortcuts.ts';

export * from './provider-actions.ts';
export * from './provider-controls.ts';
export * from './provider-display.ts';
export * from './provider-play-state.ts';
export * from './provider-plugin-parameters.js';
export * from './provider-shortcuts.ts';

export type LibreReaderProviders = {
	shortcuts: ProviderShortcuts;
	display: ProviderDisplay;
	controls: ProviderControls;
	actions: ProviderActions;
	playState: ProviderPlayState;
	pluginParameters: ProviderPluginParameters;
};

export type LibreReaderProviderSetupFn = (reader: LibreReader) => void;
