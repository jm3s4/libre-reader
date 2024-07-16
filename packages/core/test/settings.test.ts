import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { type LibreReader, createReader } from '../src/reader.ts';
import type {
	SettingsEntryCheckbox,
	SettingsEntryColor,
	SettingsEntryNumber,
	SettingsEntryRadioGroup,
	SettingsEntryRange,
	SettingsEntrySelect,
	SettingsEntrySwitch,
	SettingsEntryText,
} from '../src/settings.ts';
import type { ILibreReaderStorage } from '../src/storage.ts';
import { createMockStorage } from './__mocks__/storage.ts';

const entryTextId = 'test-setting-text-id';
const entryNumberId = 'test-setting-number-id';
const entrySliderId = 'test-setting-slider-id';
const entrySelectId = 'test-setting-select-id';
const entryRadioGroupId = 'test-setting-radio-group-id';
const entryCheckboxId = 'test-setting-checkbox-id';
const entrySwitchId = 'test-setting-switch-id';
const entryColorId = 'test-setting-color-id';

describe('settings', () => {
	let mockStorage: ILibreReaderStorage;
	let reader: LibreReader;

	let entryText: SettingsEntryText;
	let entryNumber: SettingsEntryNumber;
	let entryRange: SettingsEntryRange;
	let entrySelect: SettingsEntrySelect;
	let entryRadioGroup: SettingsEntryRadioGroup;
	let entryCheckbox: SettingsEntryCheckbox;
	let entrySwitch: SettingsEntrySwitch;
	let entryColor: SettingsEntryColor;

	beforeEach(async () => {
		mockStorage = await createMockStorage();

		reader = await createReader({
			inject: {
				storage: mockStorage,
			},
		});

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
	});

	afterEach(() => {
		reader.dispose();
		mockStorage.dispose({ clearStores: true });
	});

	it('should add an entry of each type', async () => {
		await reader.settings.addEntry(entryText);
		await reader.settings.addEntry(entryNumber);
		await reader.settings.addEntry(entryRange);
		await reader.settings.addEntry(entrySelect);
		await reader.settings.addEntry(entryRadioGroup);
		await reader.settings.addEntry(entryCheckbox);
		await reader.settings.addEntry(entrySwitch);
		await reader.settings.addEntry(entryColor);

		expect(reader.settings.getEntry(entryTextId)).toEqual(entryText);
		expect(reader.settings.getEntry(entryNumberId)).toEqual(entryNumber);
		expect(reader.settings.getEntry(entrySliderId)).toEqual(entryRange);
		expect(reader.settings.getEntry(entrySelectId)).toEqual(entrySelect);
		expect(reader.settings.getEntry(entryRadioGroupId)).toEqual(entryRadioGroup);
		expect(reader.settings.getEntry(entryCheckboxId)).toEqual(entryCheckbox);
		expect(reader.settings.getEntry(entrySwitchId)).toEqual(entrySwitch);
		expect(reader.settings.getEntry(entryColorId)).toEqual(entryColor);
	});

	it('should not add an entry with the same id as another setting', async () => {
		await reader.settings.addEntry(entryText);
		expect(reader.settings.addEntry(entryText)).rejects.toThrow(/already exists/gi);
	});

	it('should update an entry', async () => {
		await reader.settings.addEntry(entryText);
		await reader.settings.updateEntry(entryTextId, { label: 'Updated Setting Text' });
		expect(reader.settings.getEntry(entryTextId)?.label).toBe('Updated Setting Text');
	});

	it('should delete an entry', async () => {
		await reader.settings.addEntry(entryColor);
		expect(reader.settings.getEntry(entryColorId)).toBeDefined();

		await reader.settings.deleteEntry((entry) => entry.id === entryColorId);
		expect(reader.settings.getEntry(entryColorId)).toBeUndefined();
	});

	it('should retrieve all entries', async () => {
		await reader.settings.addEntry(entryText);
		await reader.settings.addEntry(entryNumber);
		await reader.settings.addEntry(entrySelect);

		const entriesIds = reader.settings.getEntries().map((entry) => entry.id);

		expect(entriesIds).toHaveLength(3);
		expect(entriesIds).toContain(entryText.id);
		expect(entriesIds).toContain(entryNumber.id);
		expect(entriesIds).toContain(entrySelect.id);
	});
});
