import type { LibreReader, SettingsEntryCheckbox } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryCheckbox(entry: SettingsEntryCheckbox, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		<sl-checkbox
			id="${entry.id}"
			@sl-change="${handler}"
		>
		</sl-checkbox>
		${EntryLabel(entry)}
	`;
}

export const EntryCheckboxMemo = memoize(EntryCheckbox);
