import type { LibreReader, SettingsFieldNumber } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldInputNumber(field: SettingsFieldNumber, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).valueAsNumber;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		${FieldLabel(field)}
		<sl-input
			type="number"
			id="${field.id}"
			min="${field.min}"
			max="${field.max}"
			step="${field.step}"
			value="${field.value}"
			@input="${handler}"
		></sl-input>
	`;
}

export const FieldInputNumberMemo = memoize(FieldInputNumber);
