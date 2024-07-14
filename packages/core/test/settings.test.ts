import { beforeEach, describe, expect, it } from 'vitest';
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

const entryTextId = 'test-setting-text-id';
const entryNumberId = 'test-setting-number-id';
const entrySliderId = 'test-setting-slider-id';
const entrySelectId = 'test-setting-select-id';
const entryRadioGroupId = 'test-setting-radio-group-id';
const entryCheckboxId = 'test-setting-checkbox-id';
const entrySwitchId = 'test-setting-switch-id';
const entryColorId = 'test-setting-color-id';

describe('SettingsProvider', () => {
	let reader: LibreReader;
	let entryText: SettingsEntryText;
	let entryNumber: SettingsEntryNumber;
	let entryRange: SettingsEntryRange;
	let entrySelect: SettingsEntrySelect;
	let entryRadioGroup: SettingsEntryRadioGroup;
	let entryCheckbox: SettingsEntryCheckbox;
	let entrySwitch: SettingsEntrySwitch;
	let entryColor: SettingsEntryColor;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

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
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		entryRadioGroup = {
			id: entryRadioGroupId,
			type: 'radio-group',
			variant: 'radio',
			label: 'Setting Radio Group',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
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

	it('should add a setting of each type', async () => {
		await reader.settings.addEntry(entryText, { persist: false });
		await reader.settings.addEntry(entryNumber, { persist: false });
		await reader.settings.addEntry(entryRange, { persist: false });
		await reader.settings.addEntry(entrySelect, { persist: false });
		await reader.settings.addEntry(entryRadioGroup, { persist: false });
		await reader.settings.addEntry(entryCheckbox, { persist: false });
		await reader.settings.addEntry(entrySwitch, { persist: false });
		await reader.settings.addEntry(entryColor, { persist: false });

		expect(reader.settings.getEntry(entryTextId)).toEqual(entryText);
		expect(reader.settings.getEntry(entryNumberId)).toEqual(entryNumber);
		expect(reader.settings.getEntry(entrySliderId)).toEqual(entryRange);
		expect(reader.settings.getEntry(entrySelectId)).toEqual(entrySelect);
		expect(reader.settings.getEntry(entryRadioGroupId)).toEqual(entryRadioGroup);
		expect(reader.settings.getEntry(entryCheckboxId)).toEqual(entryCheckbox);
		expect(reader.settings.getEntry(entrySwitchId)).toEqual(entrySwitch);
		expect(reader.settings.getEntry(entryColorId)).toEqual(entryColor);
	});

	it('should not add a setting with the same id as another setting', () => {
		reader.settings.addEntry(entryText);

		expect(() => reader.settings.addEntry(entryText)).toThrowError(/already exists/g);
	});

	it('should add a setting before another setting', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber).before(entryTextId);

		const entryTextIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryTextId);
		const entryNumberIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryNumberId);

		expect(entryNumberIndex).toBeLessThan(entryTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding before', () => {
		reader.settings.addEntry(entryCheckbox);

		expect(() => reader.settings.addEntry(entryCheckbox).before(entryCheckboxId)).toThrowError(/already exists/gi);
	});

	it('should add a setting after another setting', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber).after(entryTextId);

		const entryTextIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryTextId);
		const entryNumberIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryNumberId);

		expect(entryNumberIndex).toBeGreaterThan(entryTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding after', () => {
		reader.settings.addEntry(entryCheckbox);

		expect(() => reader.settings.addEntry(entryCheckbox).after(entryCheckboxId)).toThrowError(/already exists/gi);
	});

	it('should update a setting', () => {
		reader.settings.addEntry(entryText);
		reader.settings.updateEntry(entryTextId, { label: 'Updated Setting Text' });
		expect(reader.settings.getEntry(entryTextId)?.label).toBe('Updated Setting Text');
	});

	it('should remove a setting', () => {
		reader.settings.addEntry(entryColor);
		expect(reader.settings.getEntry(entryColorId)).toBeDefined();

		reader.settings.remove(entryColorId);
		expect(reader.settings.getEntry(entryColorId)).toBeUndefined();
	});

	it('should maintain the order of settings when a setting is removed', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber).after(entryTextId);
		reader.settings.addEntry(entrySelect).after(entryNumberId);
		reader.settings.remove(entryNumberId);

		const settings = Array.from(reader.settings.getEntries().values());
		const entryTextIndex = settings.findIndex((ctrl) => ctrl.id === entryTextId);
		const entrySelectIndex = settings.findIndex((ctrl) => ctrl.id === entrySelectId);

		expect(entrySelectIndex).toBeGreaterThan(entryTextIndex);
	});

	it('should move a setting before another setting', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.moveEntry(entryNumberId).before(entryTextId);

		const entryTextIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryTextId);
		const entryNumberIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryNumberId);

		expect(entryNumberIndex).toBeLessThan(entryTextIndex);
	});

	it('should move a setting after another setting', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.moveEntry(entryTextId).after(entryNumberId);

		const entryTextIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryTextId);
		const entryNumberIndex = reader.settings.getEntries().findIndex((ctrl) => ctrl.id === entryNumberId);

		expect(entryTextIndex).toBeGreaterThan(entryNumberIndex);
	});

	it('should throw an error if the setting to be moved does not exist', () => {
		expect(() => reader.settings.moveEntry('nonexistentsetting').before(entryTextId)).toThrowError(/cannot find/gi);
	});

	it('should return all settings when the getter settings is called', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.addEntry(entrySelect);

		const settings = reader.settings.getEntries();

		expect(settings).toHaveLength(3);
		expect(settings).toContain(entryText);
		expect(settings).toContain(entryNumber);
		expect(settings).toContain(entrySelect);
	});

	it('should clear all settings', () => {
		reader.settings.addEntry(entryText);
		reader.settings.addEntry(entryNumber);
		reader.settings.addEntry(entryRange);
		reader.settings.addEntry(entrySelect);
		reader.settings.addEntry(entryRadioGroup);
		reader.settings.addEntry(entryCheckbox);
		reader.settings.addEntry(entrySwitch);
		reader.settings.addEntry(entryColor);
		expect(reader.settings.getEntries()).toHaveLength(8);

		reader.settings.clearEntries();
		expect(reader.settings.getEntries()).toHaveLength(0);
	});
});
