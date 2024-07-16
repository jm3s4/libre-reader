import type { ILibreReaderPluginDependencies, KeyBinding } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';
import { decreaseWPC } from './internals/wpc-decrease.ts';
import { increaseWPC } from './internals/wpc-increase.ts';
import { decreaseWPM } from './internals/wpm-decrease.ts';
import { increaseWPM } from './internals/wpm-increase.ts';

export function setupKeyBindings(deps: ILibreReaderPluginDependencies) {
	const defaultKeyBindings: KeyBinding[] = [
		{
			id: 'toggle-play',
			key: 'space',
			name: 'Toggle play',
			command: () => deps.togglePlay(),
		},
		{
			id: 'go-to-start',
			key: 'home',
			name: 'Go to start',
			command: () => goToStart(deps),
		},
		{
			id: 'go-to-end',
			key: 'end',
			name: 'Go to end',
			command: () => goToEnd(deps),
		},
		{
			id: 'go-backward',
			key: 'left',
			name: 'Go backward',
			command: () => goBackward(deps),
		},
		{
			id: 'go-forward',
			key: 'right',
			name: 'Go forward',
			command: () => goForward(deps),
		},
		{
			id: 'decrease-wpm',
			key: 'down',
			name: 'Decrease words per minute',
			command: () => decreaseWPM(deps),
		},
		{
			id: 'increase-wpm',
			key: 'up',
			name: 'Increase words per minute',
			command: () => increaseWPM(deps),
		},
		{
			id: 'decrease-wpc',
			key: 'ctrl+down',
			name: 'Decrease words per cycle',
			command: () => decreaseWPC(deps),
		},
		{
			id: 'increase-wpc',
			key: 'ctrl+up',
			name: 'Increase words per cycle',
			command: () => increaseWPC(deps),
		},
	];

	for (const binding of defaultKeyBindings) {
		deps.keyBindings?.bind(binding);
	}
}
