import type { LibreReader, SettingsEntryText } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryInputText(entry: SettingsEntryText, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		${EntryLabel(entry)}
		<sl-input
			type="text"
			id="${entry.id}"
			placeholder="${entry.placeholder}"
			value="${entry.value}"
			@input="${handler}"
		></sl-input>
	`;
}

export const EntryInputTextMemo = memoize(EntryInputText);
