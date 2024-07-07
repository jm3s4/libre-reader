import type { LibreReader, SettingsFieldSwitch } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { FieldLabel } from './field-label.ts';

export function FieldSwitch(field: SettingsFieldSwitch, reader: LibreReader): Hole {
	const handler = (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		reader.api.settings?.updateField(field.id, { value });
	};

	return html`
		<sl-switch
			id="${field.id}"
			@sl-change="${handler}"
		>
		</sl-switch>
		${FieldLabel(field)}
	`;
}

export const FieldSwitchMemo = memoize(FieldSwitch);
