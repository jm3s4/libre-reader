import type { LibreReader, SettingRange } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldRange(param: SettingRange, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		${FieldLabel(param)}
		<sl-range
			type="range"
			id="${param.id}"
			min="${param.min}"
			max="${param.max}"
			step="${param.step}"
			value="${param.value}"
			@sl-input="${handler}"
		></sl-range>
	`;
}
