import type { LibreReader, SettingsEntryColor } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryColor(entry: SettingsEntryColor, reader: LibreReader): Hole {
	const handler = async (event: CustomEvent) => {
		const value = (event.target as HTMLInputElement).value;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		<sl-color-picker
			id="${entry.id}"
			@sl-input="${handler}"
		></sl-color-picker>
		${EntryLabel(entry)}
	`;
}

export const EntryColorMemo = memoize(EntryColor);
