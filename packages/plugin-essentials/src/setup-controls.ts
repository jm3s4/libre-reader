import type { Control, ILibreReaderPluginDependencies } from '@libre-reader/core';
import { goBackward } from './internals/go-backward.ts';
import { goForward } from './internals/go-forward.ts';
import { goToEnd } from './internals/go-to-end.ts';
import { goToStart } from './internals/go-to-start.ts';

export function setupControls(deps: ILibreReaderPluginDependencies) {
	const defaultControls: Control[] = [
		{
			id: 'control-go-to-start',
			type: 'button',
			position: 'center',
			text: 'Start',
			hint: 'Go to the start of the text',
			onClick: () => goToStart(deps),
		},
		{
			id: 'control-go-back',
			type: 'button',
			position: 'center',
			icon: 'carbon:skip-back',
			hint: 'Go to the previous word',
			onClick: () => goBackward(deps),
		},
		{
			if: (state) => state.isPlaying,
			id: 'control-pause',
			type: 'button',
			position: 'center',
			icon: 'carbon:pause',
			hint: 'Pause',
			onClick: () => deps.pause(),
		},
		{
			if: (state) => !state.isPlaying,
			id: 'control-play',
			type: 'button',
			position: 'center',
			icon: 'carbon:play',
			hint: 'Play',
			onClick: () => deps.play(),
		},
		{
			id: 'control-go-forward',
			type: 'button',
			position: 'center',
			icon: 'carbon:skip-forward',
			hint: 'Go to the next word',
			onClick: () => goForward(deps),
		},
		{
			id: 'control-go-to-end',
			type: 'button',
			position: 'center',
			text: 'End',
			hint: 'Go to the end of the text',
			onClick: () => goToEnd(deps),
		},
	];

	for (const control of defaultControls) {
		deps.controls.add(control);
	}
}
