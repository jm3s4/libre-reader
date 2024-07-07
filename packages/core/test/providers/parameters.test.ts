import { beforeEach, describe, expect, it } from 'vitest';
import { createReader } from '../../src/factory.ts';
import {
	type SettingsFieldCheckbox,
	type SettingsFieldColor,
	type SettingsFieldNumber,
	type SettingsFieldRadioGroup,
	type SettingsFieldRange,
	type SettingsFieldSelect,
	type SettingsFieldSwitch,
	type SettingsFieldText,
	SettingsProvider,
	provideSettings,
} from '../../src/providers/settings.ts';
import type { LibreReader } from '../../src/reader.ts';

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
	let provider: SettingsProvider;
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

		provider = new SettingsProvider(reader);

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

	it('should create an SettingsProvider instance in the reader when the provider is used', () => {
		provideSettings()(reader);

		expect(reader.api.settings).toBeInstanceOf(SettingsProvider);
	});

	it('should add a setting of each type', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber);
		provider.addField(SettingsFieldRange);
		provider.addField(SettingsFieldSelect);
		provider.addField(SettingsFieldRadioGroup);
		provider.addField(SettingsFieldCheckbox);
		provider.addField(SettingsFieldSwitch);
		provider.addField(SettingsFieldColor);

		expect(provider.getField(testSettingsFieldTextId)).toEqual(SettingsFieldText);
		expect(provider.getField(testSettingsFieldNumberId)).toEqual(SettingsFieldNumber);
		expect(provider.getField(testSettingSliderId)).toEqual(SettingsFieldRange);
		expect(provider.getField(testSettingsFieldSelectId)).toEqual(SettingsFieldSelect);
		expect(provider.getField(testSettingsFieldRadioGroupId)).toEqual(SettingsFieldRadioGroup);
		expect(provider.getField(testSettingsFieldCheckboxId)).toEqual(SettingsFieldCheckbox);
		expect(provider.getField(testSettingsFieldSwitchId)).toEqual(SettingsFieldSwitch);
		expect(provider.getField(testSettingsFieldColorId)).toEqual(SettingsFieldColor);
	});

	it('should not add a setting with the same id as another setting', () => {
		provider.addField(SettingsFieldText);

		expect(() => provider.addField(SettingsFieldText)).toThrowError(/already exists/g);
	});

	it('should add a setting before another setting', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber).before(testSettingsFieldTextId);

		const SettingsFieldTextIndex = provider.getFields().findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = provider
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeLessThan(SettingsFieldTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding before', () => {
		provider.addField(SettingsFieldCheckbox);

		expect(() => provider.addField(SettingsFieldCheckbox).before(testSettingsFieldCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a setting after another setting', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber).after(testSettingsFieldTextId);

		const SettingsFieldTextIndex = provider.getFields().findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = provider
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeGreaterThan(SettingsFieldTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding after', () => {
		provider.addField(SettingsFieldCheckbox);

		expect(() => provider.addField(SettingsFieldCheckbox).after(testSettingsFieldCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should update a setting', () => {
		provider.addField(SettingsFieldText);
		provider.updateField(testSettingsFieldTextId, { label: 'Updated Setting Text' });
		expect(provider.getField(testSettingsFieldTextId)?.label).toBe('Updated Setting Text');
	});

	it('should remove a setting', () => {
		provider.addField(SettingsFieldColor);
		expect(provider.getField(testSettingsFieldColorId)).toBeDefined();

		provider.removeField(testSettingsFieldColorId);
		expect(provider.getField(testSettingsFieldColorId)).toBeUndefined();
	});

	it('should maintain the order of settings when a setting is removed', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber).after(testSettingsFieldTextId);
		provider.addField(SettingsFieldSelect).after(testSettingsFieldNumberId);
		provider.removeField(testSettingsFieldNumberId);

		const settings = Array.from(provider.getFields().values());
		const SettingsFieldTextIndex = settings.findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldSelectIndex = settings.findIndex((ctrl) => ctrl.id === testSettingsFieldSelectId);

		expect(SettingsFieldSelectIndex).toBeGreaterThan(SettingsFieldTextIndex);
	});

	it('should move a setting before another setting', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber);
		provider.moveField(testSettingsFieldNumberId).before(testSettingsFieldTextId);

		const SettingsFieldTextIndex = provider.getFields().findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = provider
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldNumberIndex).toBeLessThan(SettingsFieldTextIndex);
	});

	it('should move a setting after another setting', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber);
		provider.moveField(testSettingsFieldTextId).after(testSettingsFieldNumberId);

		const SettingsFieldTextIndex = provider.getFields().findIndex((ctrl) => ctrl.id === testSettingsFieldTextId);
		const SettingsFieldNumberIndex = provider
			.getFields()
			.findIndex((ctrl) => ctrl.id === testSettingsFieldNumberId);

		expect(SettingsFieldTextIndex).toBeGreaterThan(SettingsFieldNumberIndex);
	});

	it('should throw an error if the setting to be moved does not exist', () => {
		expect(() => provider.moveField('nonexistentsetting').before(testSettingsFieldTextId)).toThrowError(
			/cannot find/gi,
		);
	});

	it('should return all settings when the getter settings is called', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber);
		provider.addField(SettingsFieldSelect);

		const settings = provider.getFields();

		expect(settings).toHaveLength(3);
		expect(settings).toContain(SettingsFieldText);
		expect(settings).toContain(SettingsFieldNumber);
		expect(settings).toContain(SettingsFieldSelect);
	});

	it('should clear all settings', () => {
		provider.addField(SettingsFieldText);
		provider.addField(SettingsFieldNumber);
		provider.addField(SettingsFieldRange);
		provider.addField(SettingsFieldSelect);
		provider.addField(SettingsFieldRadioGroup);
		provider.addField(SettingsFieldCheckbox);
		provider.addField(SettingsFieldSwitch);
		provider.addField(SettingsFieldColor);
		expect(provider.getFields()).toHaveLength(8);

		provider.clearFields();
		expect(provider.getFields()).toHaveLength(0);
	});
});
