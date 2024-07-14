import type { LibreReader, SettingsEntrySelect } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntrySelect(entry: SettingsEntrySelect, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		${EntryLabel(entry)}
		<sl-select
			id="${entry.id}"
			value="${entry.value}"
			@sl-change="${handler}"
		>
			${entry.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				return html`<sl-option value="${value}">${label}</sl-option>`;
			})}
		</sl-select>
	`;
}

export const EntrySelectMemo = memoize(EntrySelect);
