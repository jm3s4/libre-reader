import type { LibreReader } from '../reader.ts';
import type { ProviderActions } from './provider-actions.ts';
import type { ProviderControls } from './provider-controls.ts';
import type { ProviderDisplay } from './provider-display.ts';
import type { ProviderParameters } from './provider-parameters.ts';
import type { ProviderPlayState } from './provider-play-state.ts';
import type { ProviderShortcuts } from './provider-shortcuts.ts';

export * from './provider-actions.ts';
export * from './provider-controls.ts';
export * from './provider-display.ts';
export * from './provider-parameters.js';
export * from './provider-play-state.ts';
export * from './provider-shortcuts.ts';

export type LibreReaderProviders = {
	shortcuts: ProviderShortcuts;
	display: ProviderDisplay;
	controls: ProviderControls;
	actions: ProviderActions;
	playState: ProviderPlayState;
	parameters: ProviderParameters;
};

export type LibreReaderProviderSetupFn = (reader: LibreReader) => void;
