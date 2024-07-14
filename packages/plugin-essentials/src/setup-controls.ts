import type { Control, LibreReader } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';

const DEFAULT_CONTROLS: Control[] = [
	// left

	// center
	{
		id: 'control-go-to-start',
		type: 'button',
		position: 'center',
		text: 'Start',
		hint: 'Go to the start of the text',
		onClick: goToStart,
	},
	{
		id: 'control-go-back',
		type: 'button',
		position: 'center',
		icon: 'carbon:skip-back',
		hint: 'Go to the previous word',
		onClick: goBackward,
	},
	{
		if: (reader: LibreReader) => reader.context.snapshot.isPlaying,
		id: 'control-pause',
		type: 'button',
		position: 'center',
		icon: 'carbon:pause',
		hint: 'Pause',
		onClick: (reader: LibreReader) => reader.pause(),
	},
	{
		if: (reader: LibreReader) => !reader.context.snapshot.isPlaying,
		id: 'control-play',
		type: 'button',
		position: 'center',
		icon: 'carbon:play',
		hint: 'Play',
		onClick: (reader: LibreReader) => reader.play(),
	},
	{
		id: 'control-go-forward',
		type: 'button',
		position: 'center',
		icon: 'carbon:skip-forward',
		hint: 'Go to the next word',
		onClick: goForward,
	},
	{
		id: 'control-go-to-end',
		type: 'button',
		position: 'center',
		text: 'End',
		hint: 'Go to the end of the text',
		onClick: goToEnd,
	},

	// right
];

export function setupControls(reader: LibreReader) {
	for (const control of DEFAULT_CONTROLS) {
		reader.api.controls.addControl(control);
	}
}
