import { provideControls } from './providers/controls';
import { provideDisplayMutations } from './providers/display-mutations';
import { provideKeyboardShortcuts } from './providers/keyboard-shortcuts';
import { provideParameters } from './providers/parameters';
import { provideTimerMutations } from './providers/timer-mutations';
import { LibreReader, type LibreReaderOptions } from './reader';

export function createReader(options: LibreReaderOptions) {
	const reader = new LibreReader({
		...options,
		providers: [
			provideParameters(),
			provideControls(),
			provideDisplayMutations(),
			provideTimerMutations(),
			provideKeyboardShortcuts(),
		],
	});
	return reader;
}
