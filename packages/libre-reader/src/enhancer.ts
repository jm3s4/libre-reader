import type { ControlsEnhancer } from './enhancers/controls.ts';
import type { DisplayActionsEnhancer } from './enhancers/display-actions.ts';
import type { DisplayMutationsEnhancer } from './enhancers/display-mutations.ts';
import type { KeyboardShortcutsEnhancer } from './enhancers/keyboard-shortcuts.ts';
import type { ParametersEnhancer } from './enhancers/parameters.ts';
import type { TimerMutationsEnhancer } from './enhancers/timer-mutations.ts';
import type { LibreReader } from './index.ts';

export type LibreReaderEnhancerAPI = {
	parameters?: ParametersEnhancer;
	controls?: ControlsEnhancer;
	displayActions?: DisplayActionsEnhancer;
	displayMutations?: DisplayMutationsEnhancer;
	timerMutations?: TimerMutationsEnhancer;
	keyboardShortcuts?: KeyboardShortcutsEnhancer;
};

export type LibreReaderEnhancerSetupFn = (reader: LibreReader) => Partial<LibreReaderEnhancerAPI>;

export type LibreReaderEnhancer = (reader: LibreReader) => void;

export function defineEnhancer(setupFn: LibreReaderEnhancerSetupFn): LibreReaderEnhancer {
	return (reader) => setupFn(reader);
}
