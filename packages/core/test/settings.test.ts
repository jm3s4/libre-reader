import { beforeEach, describe, expect, it } from 'vitest';

import { type LibreReader, createReader } from '../src/reader.ts';
import type {
	SettingsFieldCheckbox,
	SettingsFieldColor,
	SettingsFieldNumber,
	SettingsFieldRadioGroup,
	SettingsFieldRange,
	SettingsFieldSelect,
	SettingsFieldSwitch,
	SettingsFieldText,
} from '../src/settings.ts';

const testSettingsFieldTextId = 'test-setting-text-id';
const testSettingsFieldNumberId = 'test-setting-number-id';
const testSettingSliderId = 'test-setting-slider-id';
const testSettingsFieldSelectId = 'test-setting-select-id';
const testSettingsFieldRadioGroupId = 'test-setting-radio-group-id';
const testSettingsFieldCheckboxId = 'test-setting-checkbox-id';
const testSettingsFieldSwitchId = 'test-setting-switch-id';
const testSettingsFieldColorId = 'test-setting-color-id';

describe('SettingsProvider', () => {
	let reader: LibreReader;
	let SettingsFieldText: SettingsFieldText;
	let SettingsFieldNumber: SettingsFieldNumber;
	let SettingsFieldRange: SettingsFieldRange;
	let SettingsFieldSelect: SettingsFieldSelect;
	let SettingsFieldRadioGroup: SettingsFieldRadioGroup;
	let SettingsFieldCheckbox: SettingsFieldCheckbox;
	let SettingsFieldSwitch: SettingsFieldSwitch;
	let SettingsFieldColor: SettingsFieldColor;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

		SettingsFieldText = {
			id: testSettingsFieldTextId,
			type: 'input-text',
			label: 'Setting Text',
			value: '',
		};

		SettingsFieldNumber = {
			id: testSettingsFieldNumberId,
			type: 'input-number',
			label: 'Setting Number',
			value: 0,
		};

		SettingsFieldRange = {
			id: testSettingSliderId,
			type: 'range',
			label: 'Setting Slider',
			value: 0,
		};

		SettingsFieldSelect = {
			id: testSettingsFieldSelectId,
			type: 'select',
			label: 'Setting Select',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		SettingsFieldRadioGroup = {
			id: testSettingsFieldRadioGroupId,
			type: 'radio-group',
			variant: 'radio',
			label: 'Setting Radio Group',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		SettingsFieldCheckbox = {
			id: testSettingsFieldCheckboxId,
			type: 'checkbox',
			label: 'Setting Checkbox',
			value: false,
		};

		SettingsFieldSwitch = {
			id: testSettingsFieldSwitchId,
			type: 'switch',
			label: 'Setting Switch',
			value: false,
		};

		SettingsFieldColor = {
			id: testSettingsFieldColorId,
			type: 'color',
			label: 'Setting Color',
			value: '',
		};
	});

	it('should add a setting of each type', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber);
		reader.settings.addField(SettingsFieldRange);
		reader.settings.addField(SettingsFieldSelect);
		reader.settings.addField(SettingsFieldRadioGroup);
		reader.settings.addField(SettingsFieldCheckbox);
		reader.settings.addField(SettingsFieldSwitch);
		reader.settings.addField(SettingsFieldColor);

		expect(reader.settings.getField(testSettingsFieldTextId)).toEqual(SettingsFieldText);
		expect(reader.settings.getField(testSettingsFieldNumberId)).toEqual(SettingsFieldNumber);
		expect(reader.settings.getField(testSettingSliderId)).toEqual(SettingsFieldRange);
		expect(reader.settings.getField(testSettingsFieldSelectId)).toEqual(SettingsFieldSelect);
		expect(reader.settings.getField(testSettingsFieldRadioGroupId)).toEqual(SettingsFieldRadioGroup);
		expect(reader.settings.getField(testSettingsFieldCheckboxId)).toEqual(SettingsFieldCheckbox);
		expect(reader.settings.getField(testSettingsFieldSwitchId)).toEqual(SettingsFieldSwitch);
		expect(reader.settings.getField(testSettingsFieldColorId)).toEqual(SettingsFieldColor);
	});

	it('should not add a setting with the same id as another setting', () => {
		reader.settings.addField(SettingsFieldText);

		expect(() => reader.settings.addField(SettingsFieldText)).toThrowError(/already exists/g);
	});

	it('should add a setting before another setting', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber).before(testSettingsFieldTextId);

		const SettingsFieldTextIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeLessThan(SettingsFieldTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding before', () => {
		reader.settings.addField(SettingsFieldCheckbox);

		expect(() => reader.settings.addField(SettingsFieldCheckbox).before(testSettingsFieldCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a setting after another setting', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber).after(testSettingsFieldTextId);

		const SettingsFieldTextIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeGreaterThan(SettingsFieldTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding after', () => {
		reader.settings.addField(SettingsFieldCheckbox);

		expect(() => reader.settings.addField(SettingsFieldCheckbox).after(testSettingsFieldCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should update a setting', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.updateField(testSettingsFieldTextId, { label: 'Updated Setting Text' });
		expect(reader.settings.getField(testSettingsFieldTextId)?.label).toBe('Updated Setting Text');
	});

	it('should remove a setting', () => {
		reader.settings.addField(SettingsFieldColor);
		expect(reader.settings.getField(testSettingsFieldColorId)).toBeDefined();

		reader.settings.removeField(testSettingsFieldColorId);
		expect(reader.settings.getField(testSettingsFieldColorId)).toBeUndefined();
	});

	it('should maintain the order of settings when a setting is removed', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber).after(testSettingsFieldTextId);
		reader.settings.addField(SettingsFieldSelect).after(testSettingsFieldNumberId);
		reader.settings.removeField(testSettingsFieldNumberId);

		const settings = Array.from(reader.settings.getFields().values());
		const SettingsFieldTextIndex = settings.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldSelectIndex = settings.findIndex((ctrl) => ctrl.id === testSettingsFieldSelectId);

		expect(SettingsFieldSelectIndex).toBeGreaterThan(SettingsFieldTextIndex);
	});

	it('should move a setting before another setting', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber);
		reader.settings.moveField(testSettingsFieldNumberId).before(testSettingsFieldTextId);

		const SettingsFieldTextIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeLessThan(SettingsFieldTextIndex);
	});

	it('should move a setting after another setting', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber);
		reader.settings.moveField(testSettingsFieldTextId).after(testSettingsFieldNumberId);

		const SettingsFieldTextIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = reader.settings
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldTextIndex).toBeGreaterThan(SettingsFieldNumberIndex);
	});

	it('should throw an error if the setting to be moved does not exist', () => {
		expect(() => reader.settings.moveField('nonexistentsetting').before(testSettingsFieldTextId)).toThrowError(
			/cannot find/gi,
		);
	});

	it('should return all settings when the getter settings is called', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber);
		reader.settings.addField(SettingsFieldSelect);

		const settings = reader.settings.getFields();

		expect(settings).toHaveLength(3);
		expect(settings).toContain(SettingsFieldText);
		expect(settings).toContain(SettingsFieldNumber);
		expect(settings).toContain(SettingsFieldSelect);
	});

	it('should clear all settings', () => {
		reader.settings.addField(SettingsFieldText);
		reader.settings.addField(SettingsFieldNumber);
		reader.settings.addField(SettingsFieldRange);
		reader.settings.addField(SettingsFieldSelect);
		reader.settings.addField(SettingsFieldRadioGroup);
		reader.settings.addField(SettingsFieldCheckbox);
		reader.settings.addField(SettingsFieldSwitch);
		reader.settings.addField(SettingsFieldColor);
		expect(reader.settings.getFields()).toHaveLength(8);

		reader.settings.clearFields();
		expect(reader.settings.getFields()).toHaveLength(0);
	});
});
