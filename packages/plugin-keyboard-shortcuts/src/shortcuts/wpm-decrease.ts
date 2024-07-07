import {
	DEFAULT_WPM,
	type LibreReader,
	type SettingsFieldCustom,
	type SettingsFieldNumber,
	WPM_ID,
} from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'down';
const DEFAULT_DECREASE = 25;

export const WPM_DECREASE: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-wpm-decrease',
	label: `Increase words per minute (-${DEFAULT_DECREASE})`,
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Decrease words per minute',
		cmd: ({ api }: LibreReader) => {
			const current = api.settings?.getField<SettingsFieldNumber>(WPM_ID)?.value ?? DEFAULT_WPM;
			api.settings?.updateField(WPM_ID, { value: current - DEFAULT_DECREASE });
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
