import { beforeEach, describe, expect, it } from 'vitest';
import { createReader } from '../../src/factory.ts';
import { type Setting, SettingsProvider, provideSettings } from '../../src/providers/settings.ts';
import type { LibreReader } from '../../src/reader.ts';

const testSettingTextId = 'test-setting-text-id';
const testSettingNumberId = 'test-setting-number-id';
const testSettingSliderId = 'test-setting-slider-id';
const testSettingSelectId = 'test-setting-select-id';
const testSettingRadioGroupId = 'test-setting-radio-group-id';
const testSettingCheckboxId = 'test-setting-checkbox-id';
const testSettingSwitchId = 'test-setting-switch-id';
const testSettingColorId = 'test-setting-color-id';

describe('SettingsProvider', () => {
	let reader: LibreReader;
	let provider: SettingsProvider;
	let settingText: Setting;
	let settingNumber: Setting;
	let settingRange: Setting;
	let settingSelect: Setting;
	let settingRadioGroup: Setting;
	let settingCheckbox: Setting;
	let settingSwitch: Setting;
	let settingColor: Setting;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

		provider = new SettingsProvider(reader);

		settingText = {
			id: testSettingTextId,
			type: 'input-text',
			label: 'Setting Text',
			value: '',
		};

		settingNumber = {
			id: testSettingNumberId,
			type: 'input-number',
			label: 'Setting Number',
			value: 0,
		};

		settingRange = {
			id: testSettingSliderId,
			type: 'range',
			label: 'Setting Slider',
			value: 0,
		};

		settingSelect = {
			id: testSettingSelectId,
			type: 'select',
			label: 'Setting Select',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		settingRadioGroup = {
			id: testSettingRadioGroupId,
			type: 'radio-group',
			variant: 'radio',
			label: 'Setting Radio Group',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		settingCheckbox = {
			id: testSettingCheckboxId,
			type: 'checkbox',
			label: 'Setting Checkbox',
			value: false,
		};

		settingSwitch = {
			id: testSettingSwitchId,
			type: 'switch',
			label: 'Setting Switch',
			value: false,
		};

		settingColor = {
			id: testSettingColorId,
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
		provider.addSetting(settingText);
		provider.addSetting(settingNumber);
		provider.addSetting(settingRange);
		provider.addSetting(settingSelect);
		provider.addSetting(settingRadioGroup);
		provider.addSetting(settingCheckbox);
		provider.addSetting(settingSwitch);
		provider.addSetting(settingColor);

		expect(provider.getSetting(testSettingTextId)).toEqual(settingText);
		expect(provider.getSetting(testSettingNumberId)).toEqual(settingNumber);
		expect(provider.getSetting(testSettingSliderId)).toEqual(settingRange);
		expect(provider.getSetting(testSettingSelectId)).toEqual(settingSelect);
		expect(provider.getSetting(testSettingRadioGroupId)).toEqual(settingRadioGroup);
		expect(provider.getSetting(testSettingCheckboxId)).toEqual(settingCheckbox);
		expect(provider.getSetting(testSettingSwitchId)).toEqual(settingSwitch);
		expect(provider.getSetting(testSettingColorId)).toEqual(settingColor);
	});

	it('should not add a setting with the same id as another setting', () => {
		provider.addSetting(settingText);

		expect(() => provider.addSetting(settingText)).toThrowError(/already exists/g);
	});

	it('should add a setting before another setting', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber).before(testSettingTextId);

		const settingTextIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingTextId);
		const settingNumberIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingNumberId);

		expect(settingNumberIndex).toBeLessThan(settingTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding before', () => {
		provider.addSetting(settingCheckbox);

		expect(() => provider.addSetting(settingCheckbox).before(testSettingCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a setting after another setting', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber).after(testSettingTextId);

		const settingTextIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingTextId);
		const settingNumberIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingNumberId);

		expect(settingNumberIndex).toBeGreaterThan(settingTextIndex);
	});

	it('should not add a setting with the same id as another setting when adding after', () => {
		provider.addSetting(settingCheckbox);

		expect(() => provider.addSetting(settingCheckbox).after(testSettingCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should update a setting', () => {
		provider.addSetting(settingText);
		provider.updateSetting(testSettingTextId, { label: 'Updated Setting Text' });
		expect(provider.getSetting(testSettingTextId)?.label).toBe('Updated Setting Text');
	});

	it('should remove a setting', () => {
		provider.addSetting(settingColor);
		expect(provider.getSetting(testSettingColorId)).toBeDefined();

		provider.removeSetting(testSettingColorId);
		expect(provider.getSetting(testSettingColorId)).toBeUndefined();
	});

	it('should maintain the order of settings when a setting is removed', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber).after(testSettingTextId);
		provider.addSetting(settingSelect).after(testSettingNumberId);
		provider.removeSetting(testSettingNumberId);

		const settings = Array.from(provider.settings.values());
		const settingTextIndex = settings.findIndex((ctrl) => ctrl.id === testSettingTextId);
		const settingSelectIndex = settings.findIndex((ctrl) => ctrl.id === testSettingSelectId);

		expect(settingSelectIndex).toBeGreaterThan(settingTextIndex);
	});

	it('should move a setting before another setting', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber);
		provider.moveSetting(testSettingNumberId).before(testSettingTextId);

		const settingTextIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingTextId);
		const settingNumberIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingNumberId);

		expect(settingNumberIndex).toBeLessThan(settingTextIndex);
	});

	it('should move a setting after another setting', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber);
		provider.moveSetting(testSettingTextId).after(testSettingNumberId);

		const settingTextIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingTextId);
		const settingNumberIndex = provider.settings.findIndex((ctrl) => ctrl.id === testSettingNumberId);

		expect(settingTextIndex).toBeGreaterThan(settingNumberIndex);
	});

	it('should throw an error if the setting to be moved does not exist', () => {
		expect(() => provider.moveSetting('nonexistentsetting').before(testSettingTextId)).toThrowError(
			/cannot find/gi,
		);
	});

	it('should return all settings when the getter settings is called', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber);
		provider.addSetting(settingSelect);

		const settings = provider.settings;

		expect(settings).toHaveLength(3);
		expect(settings).toContain(settingText);
		expect(settings).toContain(settingNumber);
		expect(settings).toContain(settingSelect);
	});

	it('should clear all settings', () => {
		provider.addSetting(settingText);
		provider.addSetting(settingNumber);
		provider.addSetting(settingRange);
		provider.addSetting(settingSelect);
		provider.addSetting(settingRadioGroup);
		provider.addSetting(settingCheckbox);
		provider.addSetting(settingSwitch);
		provider.addSetting(settingColor);
		expect(provider.settings).toHaveLength(8);

		provider.clearSettings();
		expect(provider.settings).toHaveLength(0);
	});
});
