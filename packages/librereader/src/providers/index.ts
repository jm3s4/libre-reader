import type { LibreReader } from '../reader.ts';
import type { InterfaceActionsProvider } from './interface-actions.ts';
import type { InterfaceControlsProvider } from './interface-controls.ts';
import type { ShortcutsProvider } from './shortcuts.ts';

export * from './interface-actions.ts';
export * from './interface-controls.ts';
export * from './shortcuts.ts';

export type LibreReaderProviderSetupFn = (reader: LibreReader) => void;

export type LibreReaderProviders = {
	shortcuts?: ShortcutsProvider;
	interfaceControls?: InterfaceControlsProvider;
	interfaceActions?: InterfaceActionsProvider;
};
