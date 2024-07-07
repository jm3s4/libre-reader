import type { LibreReader, SettingsFieldRange } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldRange(field: SettingsFieldRange, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		${FieldLabel(field)}
		<sl-range
			type="range"
			id="${field.id}"
			min="${field.min}"
			max="${field.max}"
			step="${field.step}"
			value="${field.value}"
			@sl-input="${handler}"
		></sl-range>
	`;
}

export const FieldRangeMemo = memoize(FieldRange);
