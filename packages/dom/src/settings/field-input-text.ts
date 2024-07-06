import type { LibreReader, SettingText } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldInputText(param: SettingText, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		${FieldLabel(param)}
		<sl-input
			type="text"
			id="${param.id}"
			placeholder="${param.placeholder}"
			value="${param.value}"
			@input="${handler}"
		></sl-input>
	`;
}
