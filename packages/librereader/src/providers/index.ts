import type { ILibreReader } from '../reader.ts';
import type { IInterfaceActionsProvider } from './interface-actions.ts';
import type { IInterfaceControlsProvider } from './interface-controls.ts';
import type { IShortcutsProvider } from './shortcuts.ts';

export * from './interface-actions.ts';
export * from './interface-controls.ts';
export * from './shortcuts.ts';

export type LibreReaderProviderSetupFn = (reader: ILibreReader) => void;

export type LibreReaderProviders = {
	shortcuts?: IShortcutsProvider;
	interfaceControls?: IInterfaceControlsProvider;
	interfaceActions?: IInterfaceActionsProvider;
};
