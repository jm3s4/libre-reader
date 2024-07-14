import type { LibreReader, SettingsEntry } from '@libre-reader/core';
import type { Hole } from 'uhtml/preactive';
import { EntryCheckboxMemo } from './entry-checkbox.ts';
import { EntryColorMemo } from './entry-color.ts';
import { EntryCustomMemo } from './entry-custom.ts';
import { EntryInputNumberMemo } from './entry-number.ts';
import { EntryRadioGroupMemo } from './entry-radio-group.ts';
import { EntryRangeMemo } from './entry-range.ts';
import { EntrySelectMemo } from './entry-select.ts';
import { EntrySwitchMemo } from './entry-switch.ts';
import { EntryInputTextMemo } from './entry-text.ts';

export const resolveEntry = (entry: SettingsEntry, reader: LibreReader): Hole | null => {
	switch (entry.type) {
		case 'text':
			return EntryInputTextMemo(entry, reader);
		case 'number':
			return EntryInputNumberMemo(entry, reader);
		case 'range':
			return EntryRangeMemo(entry, reader);
		case 'select':
			return EntrySelectMemo(entry, reader);
		case 'radio-group':
			return EntryRadioGroupMemo(entry, reader);
		case 'checkbox':
			return EntryCheckboxMemo(entry, reader);
		case 'switch':
			return EntrySwitchMemo(entry, reader);
		case 'color':
			return EntryColorMemo(entry, reader);
		case 'custom':
			return EntryCustomMemo(entry, reader);
		default:
			return null;
	}
};
