import type { LibreReader } from './index.ts';
import type { ControlsProvider } from './providers/controls.ts';
import type { DisplayMutationsProvider } from './providers/display-mutations.ts';
import type { KeyboardShortcutsProvider } from './providers/keyboard-shortcuts.ts';
import type { ParametersProvider } from './providers/parameters.ts';
import type { TimerMutationsProvider } from './providers/timer-mutations.ts';

export type LibreReaderProviderAPI = {
	parameters?: ParametersProvider;
	controls?: ControlsProvider;
	displayMutations?: DisplayMutationsProvider;
	timerMutations?: TimerMutationsProvider;
	keyboardShortcuts?: KeyboardShortcutsProvider;
};

export type LibreReaderProviderSetupFn = (reader: LibreReader) => Partial<LibreReaderProviderAPI>;

export type LibreReaderProvider = (reader: LibreReader) => void;

export function defineProvider(setupFn: LibreReaderProviderSetupFn): LibreReaderProvider {
	return (reader) => setupFn(reader);
}
