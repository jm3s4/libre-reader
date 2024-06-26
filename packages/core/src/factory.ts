import { withControls } from './enhancers/controls';
import { withDisplayMutations } from './enhancers/display-mutations';
import { withKeyboardShortcuts } from './enhancers/keyboard-shortcuts';
import { withParameters } from './enhancers/parameters';
import { withTimerMutations } from './enhancers/timer-mutations';
import { LibreReader, type LibreReaderOptions } from './reader';

export function createReader(options: LibreReaderOptions) {
	const reader = new LibreReader({
		...options,
		enhanced: [
			withParameters(),
			withControls(),
			withDisplayMutations(),
			withTimerMutations(),
			withKeyboardShortcuts(),
		],
	});
	return reader;
}
