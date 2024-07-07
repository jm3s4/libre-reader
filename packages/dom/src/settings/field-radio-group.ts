import type { LibreReader, SettingsFieldRadioGroup } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldRadioGroup(field: SettingsFieldRadioGroup, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		${FieldLabel(field)}
		<sl-radio-group
			id="${field.id}"
			value="${field.value}"
			@sl-change="${handler}"
		>
			${field.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				if (field.variant === 'button') {
					return html`<sl-radio-button value="${value}">${label}</sl-radio-button>`;
				}

				return html`<sl-radio value="${value}">${label}</sl-radio>`;
			})}
		</sl-radio-group>
	`;
}

export const FieldRadioGroupMemo = memoize(FieldRadioGroup);
