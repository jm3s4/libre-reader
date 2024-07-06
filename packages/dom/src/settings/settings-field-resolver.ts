import type { LibreReader, SettingsField } from '@libre-reader/core';
import type { Hole } from 'uhtml/preactive';
import { FieldCheckbox } from './field-checkbox.ts';
import { FieldColor } from './field-color.ts';
import { FieldInputNumber } from './field-input-number.ts';
import { FieldInputText } from './field-input-text.ts';
import { FieldRadioGroup } from './field-radio-group.ts';
import { FieldRange } from './field-range.ts';
import { FieldSelect } from './field-select.ts';
import { FieldSwitch } from './field-switch.ts';

export const resolveField = (field: SettingsField, reader: LibreReader): Hole | null => {
	switch (field.type) {
		case 'input-text':
			return FieldInputText(field, reader);
		case 'input-number':
			return FieldInputNumber(field, reader);
		case 'range':
			return FieldRange(field, reader);
		case 'select':
			return FieldSelect(field, reader);
		case 'radio-group':
			return FieldRadioGroup(field, reader);
		case 'checkbox':
			return FieldCheckbox(field, reader);
		case 'switch':
			return FieldSwitch(field, reader);
		case 'color':
			return FieldColor(field, reader);
		default:
			return null;
	}
};
