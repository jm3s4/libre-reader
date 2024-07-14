import type { LibreReader, SettingsEntrySwitch } from '@libre-reader/core';
import memoize from 'micro-memoize';
import { type Hole, html } from 'uhtml/preactive';
import { EntryLabel } from './entry-label.ts';

export function EntrySwitch(entry: SettingsEntrySwitch, reader: LibreReader): Hole {
	const handler = async (event: Event) => {
		const value = (event.target as HTMLInputElement).checked;
		await reader.settings.updateEntry(entry.id, { value });
	};

	return html`
		<input
			id="${entry.id}"
			type="checkbox"
			checked="${entry.value}"
			@change="${handler}"
		/>
		${EntryLabel(entry)}
	`;
}

export const EntrySwitchMemo = memoize(EntrySwitch);

// import type { LibreReader, SettingsEntrySwitch } from '@libre-reader/core';
// import memoize from 'micro-memoize';
// import { type Hole, html } from 'uhtml/preactive';
// import { EntryLabel } from './entry-label.ts';

// export function EntrySwitch(entry: SettingsEntrySwitch, reader: LibreReader): Hole {
// 	const handler = async (event: Event) => {
// 		const value = (event.target as HTMLInputElement).checked;
// 		await reader.settings.updateEntry(entry.id, { value });
// 	};

// 	return html`
// 		<sl-switch
// 			id="${entry.id}"
// 			@sl-change="${handler}"
// 		>
// 		</sl-switch>
// 		${EntryLabel(entry)}
// 	`;
// }

// export const EntrySwitchMemo = memoize(EntrySwitch);
