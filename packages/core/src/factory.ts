import { provideControls } from './providers/controls.ts';
import { provideDisplayMutations } from './providers/display-mutations.ts';
import { provideKeyboardShortcuts } from './providers/keyboard-shortcuts.ts';
import { provideSettings } from './providers/settings.ts';
import { provideTimerMutations } from './providers/timer-mutations.ts';
import { LibreReader, type LibreReaderOptions } from './reader.ts';

export function createReader(options: LibreReaderOptions) {
	const reader = new LibreReader({
		...options,
		providers: [
			provideSettings(),
			provideControls(),
			provideDisplayMutations(),
			provideTimerMutations(),
			provideKeyboardShortcuts(),
		],
	});
	return reader;
}
