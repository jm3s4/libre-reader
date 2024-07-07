import type { LibreReader, SettingsFieldSelect } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldSelect(field: SettingsFieldSelect, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		${FieldLabel(field)}
		<sl-select
			id="${field.id}"
			@change="${handler}"
		>
			${field.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				return html`<sl-option value="${value}">${label}</sl-option>`;
			})}
		</sl-select>
	`;
}

export const FieldSelectMemo = memoize(FieldSelect);
