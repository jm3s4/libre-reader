import type { LibreReader, SettingsEntryNumber } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryInputNumber(entry: SettingsEntryNumber, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).valueAsNumber;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		${EntryLabel(entry)}
		<sl-input
			type="number"
			id="${entry.id}"
			min="${entry.min}"
			max="${entry.max}"
			step="${entry.step}"
			value="${entry.value}"
			@input="${handler}"
		></sl-input>
	`;
}

export const EntryInputNumberMemo = memoize(EntryInputNumber);
