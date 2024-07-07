import type { LibreReader, SettingsFieldText } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldInputText(field: SettingsFieldText, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		${FieldLabel(field)}
		<sl-input
			type="text"
			id="${field.id}"
			placeholder="${field.placeholder}"
			value="${field.value}"
			@input="${handler}"
		></sl-input>
	`;
}

export const FieldInputTextMemo = memoize(FieldInputText);
