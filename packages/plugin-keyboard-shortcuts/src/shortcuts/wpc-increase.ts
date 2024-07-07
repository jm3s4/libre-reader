import {
	DEFAULT_WPC,
	type LibreReader,
	type SettingsFieldCustom,
	type SettingsFieldNumber,
	WPC_ID,
} from '@libre-reader/core';
import { handleOnMount } from '../handle-onmount.ts';
import { handleRender } from '../handle-render.ts';

const DEFAULT_KEY = 'ctrl+up';
const DEFAULT_INCREASE = 1;

export const WPC_INCREASE: SettingsFieldCustom<string> = {
	type: 'custom',
	id: 'ks-wpc-increase',
	label: `Increase words per cycle (+${DEFAULT_INCREASE})`,
	value: DEFAULT_KEY,
	metadata: {
		scope: 'keyboard-shortcuts',
		cmdName: 'Increase words per cycle',
		cmd: ({ api }: LibreReader) => {
			const current = api.settings?.getField<SettingsFieldNumber>(WPC_ID)?.value ?? DEFAULT_WPC;
			api.settings?.updateField(WPC_ID, { value: current + DEFAULT_INCREASE });
		},
	},
	render(reader: LibreReader) {
		return handleRender({ reader, field: this });
	},
	onMount(reader: LibreReader, element: HTMLElement) {
		handleOnMount({ reader, element, field: this });
	},
};
