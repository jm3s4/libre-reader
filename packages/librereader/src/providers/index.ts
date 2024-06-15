import type { LibreReader } from '../reader.ts';
import type { ProviderActions } from './provider-actions.ts';
import type { ProviderControls } from './provider-controls.ts';
import type { ProviderDisplay } from './provider-display.ts';
import type { ProviderShortcuts } from './provider-shortcuts.ts';

export * from './provider-actions.ts';
export * from './provider-controls.ts';
export * from './provider-display.ts';
export * from './provider-shortcuts.ts';

export type LibreReaderProviders = {
	shortcuts?: ProviderShortcuts;
	display?: ProviderDisplay;
	controls?: ProviderControls;
	actions?: ProviderActions;
};

export type LibreReaderProviderSetupFn = (reader: LibreReader) => void;
