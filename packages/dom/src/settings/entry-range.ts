import type { LibreReader, SettingsEntryRange } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryRange(entry: SettingsEntryRange, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		${EntryLabel(entry)}
		<sl-range
			type="range"
			id="${entry.id}"
			min="${entry.min}"
			max="${entry.max}"
			step="${entry.step}"
			value="${entry.value}"
			@sl-input="${handler}"
		></sl-range>
	`;
}

export const EntryRangeMemo = memoize(EntryRange);
