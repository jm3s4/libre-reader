import type { LibreReader, Setting } from '@libre-reader/core';
import type { Hole } from 'uhtml/preactive';
import { FieldCheckbox } from './field-checkbox.ts';
import { FieldColor } from './field-color.ts';
import { FieldInputNumber } from './field-input-number.ts';
import { FieldInputText } from './field-input-text.ts';
import { FieldRadioGroup } from './field-radio-group.ts';
import { FieldRange } from './field-range.ts';
import { FieldSelect } from './field-select.ts';
import { FieldSwitch } from './field-switch.ts';

export const resolveField = (param: Setting, reader: LibreReader): Hole | null => {
	switch (param.type) {
		case 'input-text':
			return FieldInputText(param, reader);
		case 'input-number':
			return FieldInputNumber(param, reader);
		case 'range':
			return FieldRange(param, reader);
		case 'select':
			return FieldSelect(param, reader);
		case 'radio-group':
			return FieldRadioGroup(param, reader);
		case 'checkbox':
			return FieldCheckbox(param, reader);
		case 'switch':
			return FieldSwitch(param, reader);
		case 'color':
			return FieldColor(param, reader);
		default:
			return null;
	}
};
