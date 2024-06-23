import type { ControlsEnhancer } from './enhancers/withControls.ts';
import type { DisplayActionsEnhancer } from './enhancers/withDisplayActions.ts';
import type { DisplayMutationsEnhancer } from './enhancers/withDisplayMutations.ts';
import type { KeyboardShortcutsEnhancer } from './enhancers/withKeyboardShortcuts.ts';
import type { ParametersEnhancer } from './enhancers/withParameters.ts';
import type { TimerMutationsEnhancer } from './enhancers/withTimerMutations.ts';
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
