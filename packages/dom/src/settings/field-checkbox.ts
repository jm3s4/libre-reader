import type { LibreReader, Setting } from '@libre-reader/core';
import { html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldCheckbox(param: Setting, reader: LibreReader) {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		reader.api.settings?.updateSetting(param.id, { value });
	};

	return html`
		<sl-checkbox
			id="${param.id}"
			@sl-change="${handler}"
		>
		</sl-checkbox>
		${FieldLabel(param)}
	`;
}
