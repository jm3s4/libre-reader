import type { Control, LibreReader } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';

export function setupControls(reader: LibreReader) {
	const defaultControls: Control[] = [
		{
			id: 'control-go-to-start',
			type: 'button',
			position: 'center',
			text: 'Start',
			hint: 'Go to the start of the text',
			onClick: () => goToStart(reader),
		},
		{
			id: 'control-go-back',
			type: 'button',
			position: 'center',
			icon: 'carbon:skip-back',
			hint: 'Go to the previous word',
			onClick: () => goBackward(reader),
		},
		{
			if: (reader) => reader.context.state.isPlaying,
			id: 'control-pause',
			type: 'button',
			position: 'center',
			icon: 'carbon:pause',
			hint: 'Pause',
			onClick: () => reader.pause(),
		},
		{
			if: (reader) => !reader.context.state.isPlaying,
			id: 'control-play',
			type: 'button',
			position: 'center',
			icon: 'carbon:play',
			hint: 'Play',
			onClick: () => reader.play(),
		},
		{
			id: 'control-go-forward',
			type: 'button',
			position: 'center',
			icon: 'carbon:skip-forward',
			hint: 'Go to the next word',
			onClick: () => goForward(reader),
		},
		{
			id: 'control-go-to-end',
			type: 'button',
			position: 'center',
			text: 'End',
			hint: 'Go to the end of the text',
			onClick: () => goToEnd(reader),
		},
	];

	for (const control of defaultControls) {
		reader.providers.controls.add(control);
	}
}
