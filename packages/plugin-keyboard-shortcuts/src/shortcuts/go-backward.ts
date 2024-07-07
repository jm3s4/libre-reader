import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'left';

export const GO_BACKWARD: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-go-backward',
	label: 'Go backward',
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Go backward',
		cmd: (reader: LibreReader) => {
			reader.goBackward();
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
