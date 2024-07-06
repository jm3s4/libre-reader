import type { LibreReader, SettingRadioGroup } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label';

export function FieldRadioGroup(param: SettingRadioGroup, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		${FieldLabel(param)}
		<sl-radio-group
			id="${param.id}"
			value="${param.value}"
			@sl-change="${handler}"
		>
			${param.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				if (param.variant === 'button') {
					return html`<sl-radio-button value="${value}">${label}</sl-radio-button>`;
				}

				return html`<sl-radio value="${value}">${label}</sl-radio>`;
			})}
		</sl-radio-group>
	`;
}
