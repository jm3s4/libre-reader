import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'p';

export const PAUSE: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-pause',
	label: 'Pause',
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Pause',
		cmd: (reader: LibreReader) => {
			reader.pause();
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
