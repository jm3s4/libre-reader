import type { LibreReader, SettingsFieldCheckbox } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldCheckbox(field: SettingsFieldCheckbox, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		<sl-checkbox
			id="${field.id}"
			@sl-change="${handler}"
		>
		</sl-checkbox>
		${FieldLabel(field)}
	`;
}
