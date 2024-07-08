import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'space';

export const TOGGLE_PLAY: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-toggle-play',
	label: 'Toggle Play',
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Toggle Play',
		cmd: (reader: LibreReader) => {
			if (reader.context.snapshot.isPlaying) {
				reader.pause();
			} else {
				reader.play();
			}
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
