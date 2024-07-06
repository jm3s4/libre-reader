import type { LibreReader, SettingNumber } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldInputNumber(param: SettingNumber, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).valueAsNumber;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		${FieldLabel(param)}
		<sl-input
			type="number"
			id="${param.id}"
			min="${param.min}"
			max="${param.max}"
			step="${param.step}"
			value="${param.value}"
			@input="${handler}"
		></sl-input>
	`;
}
