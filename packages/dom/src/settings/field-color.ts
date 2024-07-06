import type { LibreReader, SettingColor } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldColor(param: SettingColor, reader: LibreReader) {
	const handler = (event: CustomEvent) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		<sl-color-picker
			id="${param.id}"
			@sl-input="${handler}"
		></sl-color-picker>
		${FieldLabel(param)}
	`;
}
