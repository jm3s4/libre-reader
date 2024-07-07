import type { LibreReader, SettingsFieldCustom } from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'right';

export const GO_FORWARD: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-go-forward',
	label: 'Go forward',
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Go forward',
		cmd: (reader: LibreReader) => {
			reader.goForward();
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
