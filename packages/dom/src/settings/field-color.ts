import type { LibreReader, SettingsFieldColor } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldColor(field: SettingsFieldColor, reader: LibreReader): Hole {
	const handler = (event: CustomEvent) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		<sl-color-picker
			id="${field.id}"
			@sl-input="${handler}"
		></sl-color-picker>
		${FieldLabel(field)}
	`;
}

export const FieldColorMemo = memoize(FieldColor);
