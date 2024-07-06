import type { LibreReader, SettingSwitch } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldSwitch(param: SettingSwitch, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		<sl-switch
			id="${param.id}"
			@sl-change="${handler}"
		>
		</sl-switch>
		${FieldLabel(param)}
	`;
}
