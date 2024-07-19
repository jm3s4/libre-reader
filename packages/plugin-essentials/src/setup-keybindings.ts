import type { KeyBinding, LibreReader } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';
import { decreaseWPC } from './internals/wpc-decrease.ts';
import { increaseWPC } from './internals/wpc-increase.ts';
import { decreaseWPM } from './internals/wpm-decrease.ts';
import { increaseWPM } from './internals/wpm-increase.ts';

export function setupKeyBindings(reader: LibreReader) {
	const defaultKeyBindings: KeyBinding[] = [
		{
			id: 'toggle-play',
			key: 'space',
			name: 'Toggle play',
			command: () => reader.togglePlay(),
		},
		{
			id: 'go-to-start',
			key: 'home',
			name: 'Go to start',
			command: () => goToStart(reader),
		},
		{
			id: 'go-to-end',
			key: 'end',
			name: 'Go to end',
			command: () => goToEnd(reader),
		},
		{
			id: 'go-backward',
			key: 'left',
			name: 'Go backward',
			command: () => goBackward(reader),
		},
		{
			id: 'go-forward',
			key: 'right',
			name: 'Go forward',
			command: () => goForward(reader),
		},
		{
			id: 'decrease-wpm',
			key: 'down',
			name: 'Decrease words per minute',
			command: () => decreaseWPM(reader),
		},
		{
			id: 'increase-wpm',
			key: 'up',
			name: 'Increase words per minute',
			command: () => increaseWPM(reader),
		},
		{
			id: 'decrease-wpc',
			key: 'ctrl+down',
			name: 'Decrease words per cycle',
			command: () => decreaseWPC(reader),
		},
		{
			id: 'increase-wpc',
			key: 'ctrl+up',
			name: 'Increase words per cycle',
			command: () => increaseWPC(reader),
		},
	];

	for (const binding of defaultKeyBindings) {
		reader.providers.keyBindings?.bind(binding);
	}
}
