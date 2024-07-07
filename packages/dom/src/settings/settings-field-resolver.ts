import type { LibreReader, SettingsField } from '@libre-reader/core';
import type { Hole } from 'uhtml/preactive';

import { FieldCheckboxMemo } from './field-checkbox.ts';
import { FieldColorMemo } from './field-color.ts';
import { FieldCustomMemo } from './field-custom.ts';
import { FieldInputNumberMemo } from './field-input-number.ts';
import { FieldInputTextMemo } from './field-input-text.ts';
import { FieldRadioGroupMemo } from './field-radio-group.ts';
import { FieldRangeMemo } from './field-range.ts';
import { FieldSelectMemo } from './field-select.ts';
import { FieldSwitchMemo } from './field-switch.ts';

export const resolveField = (field: SettingsField, reader: LibreReader): Hole | null => {
	switch (field.type) {
		case 'input-text':
			return FieldInputTextMemo(field, reader);
		case 'input-number':
			return FieldInputNumberMemo(field, reader);
		case 'range':
			return FieldRangeMemo(field, reader);
		case 'select':
			return FieldSelectMemo(field, reader);
		case 'radio-group':
			return FieldRadioGroupMemo(field, reader);
		case 'checkbox':
			return FieldCheckboxMemo(field, reader);
		case 'switch':
			return FieldSwitchMemo(field, reader);
		case 'color':
			return FieldColorMemo(field, reader);
		case 'custom':
			return FieldCustomMemo(field, reader);
		default:
			return null;
	}
};
