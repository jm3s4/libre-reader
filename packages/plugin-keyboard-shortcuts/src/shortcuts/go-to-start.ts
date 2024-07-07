import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'home';

export const GO_TO_START: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-go-to-start',
	label: 'Go to start',
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Go to start',
		cmd: (reader: LibreReader) => {
			reader.goToStart();
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
