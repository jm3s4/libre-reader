import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { LibreReader } from '../src/reader.ts';
import type {
	SettingsEntryCheckbox,
	SettingsEntryColor,
	SettingsEntryCustom,
	SettingsEntryNumber,
	SettingsEntryRadioGroup,
	SettingsEntryRange,
	SettingsEntrySelect,
	SettingsEntrySwitch,
	SettingsEntryText,
} from '../src/settings.ts';
import { createMockReader } from './__mocks__/reader.ts';

const entryTextId = 'test-setting-text-id';
const entryNumberId = 'test-setting-number-id';
const entrySliderId = 'test-setting-slider-id';
const entrySelectId = 'test-setting-select-id';
const entryRadioGroupId = 'test-setting-radio-group-id';
const entryCheckboxId = 'test-setting-checkbox-id';
const entrySwitchId = 'test-setting-switch-id';
const entryColorId = 'test-setting-color-id';
const entryCustomId = 'test-setting-custom-id';

describe('settings', () => {
	let reader: LibreReader;

	let entryText: SettingsEntryText;
	let entryNumber: SettingsEntryNumber;
	let entryRange: SettingsEntryRange;
	let entrySelect: SettingsEntrySelect;
	let entryRadioGroup: SettingsEntryRadioGroup;
	let entryCheckbox: SettingsEntryCheckbox;
	let entrySwitch: SettingsEntrySwitch;
	let entryColor: SettingsEntryColor;
	let entryCustom: SettingsEntryCustom;

	beforeEach(async () => {
		reader = await createMockReader();

		entryText = {
			id: entryTextId,
			type: 'text',
			label: 'Setting Text',
			value: '',
		};

		entryNumber = {
			id: entryNumberId,
			type: 'number',
			label: 'Setting Number',
			value: 0,
		};

		entryRange = {
			id: entrySliderId,
			type: 'range',
			label: 'Setting Slider',
			value: 0,
		};

		entrySelect = {
			id: entrySelectId,
			type: 'select',
			label: 'Setting Select',
			value: '',
			options: [
				{ label: 'Option 1', value: '1' },
				{ label: 'Option 2', value: '2' },
				{ label: 'Option 3', value: '3' },
			],
		};

		entryRadioGroup = {
			id: entryRadioGroupId,
			type: 'radio-group',
			variant: 'radio',
			label: 'Setting Radio Group',
			value: '',
			options: [
				{ label: 'Option 1', value: '1' },
				{ label: 'Option 2', value: '2' },
				{ label: 'Option 3', value: '3' },
			],
		};

		entryCheckbox = {
			id: entryCheckboxId,
			type: 'checkbox',
			label: 'Setting Checkbox',
			value: false,
		};

		entrySwitch = {
			id: entrySwitchId,
			type: 'switch',
			label: 'Setting Switch',
			value: false,
		};

		entryColor = {
			id: entryColorId,
			type: 'color',
			label: 'Setting Color',
			value: '',
		};

		entryCustom = {
			id: entryCustomId,
			type: 'custom',
			label: 'Setting Custom',
			value: '',
		};
	});

	afterEach(async () => {
		await reader.dispose();
	});

	it('adds an entry of each type', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.addEntry(entryRange);
		reader.settings.addEntry(entrySelect);
		reader.settings.addEntry(entryRadioGroup);
		reader.settings.addEntry(entryCheckbox);
		reader.settings.addEntry(entrySwitch);
		reader.settings.addEntry(entryColor);
		reader.settings.addEntry(entryCustom);

		expect(reader.settings.getEntry(entryTextId)).toEqual(entryText);
		expect(reader.settings.getEntry(entryNumberId)).toEqual(entryNumber);
		expect(reader.settings.getEntry(entrySliderId)).toEqual(entryRange);
		expect(reader.settings.getEntry(entrySelectId)).toEqual(entrySelect);
		expect(reader.settings.getEntry(entryRadioGroupId)).toEqual(entryRadioGroup);
		expect(reader.settings.getEntry(entryCheckboxId)).toEqual(entryCheckbox);
		expect(reader.settings.getEntry(entrySwitchId)).toEqual(entrySwitch);
		expect(reader.settings.getEntry(entryColorId)).toEqual(entryColor);
		expect(reader.settings.getEntry(entryCustomId)).toEqual(entryCustom);
	});

	it('does not add an entry with the same id as another entry', () => {
		reader.settings.addEntry(entryText);
		expect(() => reader.settings.addEntry(entryText)).toThrow(/already exists/gi);
	});

	it('updates an entry', () => {
		reader.settings.addEntry(entryText);
		reader.settings.updateEntry(entryTextId, { label: 'Updated Setting Text' });
		expect(reader.settings.getEntry(entryTextId)?.label).toBe('Updated Setting Text');
	});

	it('deletes an entry', () => {
		reader.settings.addEntry(entryColor);
		expect(reader.settings.getEntry(entryColorId)).toBeDefined();

		reader.settings.deleteEntry((entry) => entry.id === entryColorId);
		expect(reader.settings.getEntry(entryColorId)).toBeUndefined();
	});

	it('retrieves all entries', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.addEntry(entrySelect);

		const entriesIds = reader.settings.getEntries().map((entry) => entry.id);

		expect(entriesIds).toHaveLength(3);
		expect(entriesIds).toContain(entryText.id);
		expect(entriesIds).toContain(entryNumber.id);
		expect(entriesIds).toContain(entrySelect.id);
	});
});
