import type { KeyBinding, LibreReader } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';
import { togglePlay } from './internals/toggle-play.ts';
import { decreaseWPC } from './internals/wpc-decrease.ts';
import { increaseWPC } from './internals/wpc-increase.ts';
import { decreaseWPM } from './internals/wpm-decrease.ts';
import { increaseWPM } from './internals/wpm-increase.ts';

const DEFAULT_KEYBINDINGS: KeyBinding[] = [
	{
		id: 'toggle-play',
		key: 'space',
		name: 'Toggle play',
		command: togglePlay,
	},
	{
		id: 'go-to-start',
		key: 'home',
		name: 'Go to start',
		command: goToStart,
	},
	{
		id: 'go-to-end',
		key: 'end',
		name: 'Go to end',
		command: goToEnd,
	},
	{
		id: 'go-backward',
		key: 'left',
		name: 'Go backward',
		command: goBackward,
	},
	{
		id: 'go-forward',
		key: 'right',
		name: 'Go forward',
		command: goForward,
	},
	{
		id: 'decrease-wpm',
		key: 'down',
		name: 'Decrease words per minute',
		command: decreaseWPM,
	},
	{
		id: 'increase-wpm',
		key: 'up',
		name: 'Increase words per minute',
		command: increaseWPM,
	},
	{
		id: 'decrease-wpc',
		key: 'ctrl+down',
		name: 'Decrease words per cycle',
		command: decreaseWPC,
	},
	{
		id: 'increase-wpc',
		key: 'ctrl+up',
		name: 'Increase words per cycle',
		command: increaseWPC,
	},
];

export function setupKeyBindings(reader: LibreReader) {
	for (const binding of DEFAULT_KEYBINDINGS) {
		reader.api.keyBindings?.add(binding);
	}
}
