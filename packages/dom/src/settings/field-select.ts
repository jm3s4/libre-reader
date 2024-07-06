import type { LibreReader, SettingSelect } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldSelect(param: SettingSelect, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		${FieldLabel(param)}
		<sl-select
			id="${param.id}"
			@change="${handler}"
		>
			${param.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				return html`<sl-option value="${value}">${label}</sl-option>`;
			})}
		</sl-select>
	`;
}
