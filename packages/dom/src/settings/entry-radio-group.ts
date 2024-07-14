import type { LibreReader, SettingsEntryRadioGroup } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntryRadioGroup(entry: SettingsEntryRadioGroup, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).value;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		${EntryLabel(entry)}
		<sl-radio-group
			id="${entry.id}"
			value="${entry.value}"
			@sl-change="${handler}"
		>
			${entry.options.map((option) => {
				const value = typeof option === 'string' ? option : option.value;
				const label = typeof option === 'string' ? option : option.label;

				if (entry.variant === 'button') {
					return html`<sl-radio-button value="${value}">${label}</sl-radio-button>`;
				}

				return html`<sl-radio value="${value}">${label}</sl-radio>`;
			})}
		</sl-radio-group>
	`;
}

export const EntryRadioGroupMemo = memoize(EntryRadioGroup);
