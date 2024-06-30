import { beforeEach, describe, expect, it } from 'vitest';
import { createReader } from '../../src/factory.ts';
import { type Parameter, ParametersProvider, provideParameters } from '../../src/providers/parameters.ts';
import type { LibreReader } from '../../src/reader.ts';

const testParameterTextId = 'test-parameter-text-id';
const testParameterNumberId = 'test-parameter-number-id';
const testParameterSliderId = 'test-parameter-slider-id';
const testParameterSelectId = 'test-parameter-select-id';
const testParameterRadioGroupId = 'test-parameter-radio-group-id';
const testParameterCheckboxId = 'test-parameter-checkbox-id';
const testParameterSwitchId = 'test-parameter-switch-id';
const testParameterColorId = 'test-parameter-color-id';

describe('ParametersProvider', () => {
	let reader: LibreReader;
	let provider: ParametersProvider;
	let parameterText: Parameter;
	let parameterNumber: Parameter;
	let parameterSlider: Parameter;
	let parameterSelect: Parameter;
	let parameterRadioGroup: Parameter;
	let parameterCheckbox: Parameter;
	let parameterSwitch: Parameter;
	let parameterColor: Parameter;

	beforeEach(() => {
		reader = createReader({ nodes: [] });

		provider = new ParametersProvider(reader);

		parameterText = {
			id: testParameterTextId,
			type: 'text',
			label: 'Parameter Text',
			value: '',
		};

		parameterNumber = {
			id: testParameterNumberId,
			type: 'number',
			label: 'Parameter Number',
			value: 0,
		};

		parameterSlider = {
			id: testParameterSliderId,
			type: 'slider',
			label: 'Parameter Slider',
			value: [0],
		};

		parameterSelect = {
			id: testParameterSelectId,
			type: 'select',
			label: 'Parameter Select',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		parameterRadioGroup = {
			id: testParameterRadioGroupId,
			type: 'radio-group',
			label: 'Parameter Radio Group',
			value: '',
			options: ['Option 1', 'Option 2', 'Option 3'],
		};

		parameterCheckbox = {
			id: testParameterCheckboxId,
			type: 'checkbox',
			label: 'Parameter Checkbox',
			value: false,
		};

		parameterSwitch = {
			id: testParameterSwitchId,
			type: 'switch',
			label: 'Parameter Switch',
			value: false,
		};

		parameterColor = {
			id: testParameterColorId,
			type: 'color',
			label: 'Parameter Color',
			value: '',
		};
	});

	it('should create an ParametersProvider instance in the reader when the provider is used', () => {
		provideParameters()(reader);

		expect(reader.api.parameters).toBeInstanceOf(ParametersProvider);
	});

	it('should add a parameter of each type', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber);
		provider.addParameter(parameterSlider);
		provider.addParameter(parameterSelect);
		provider.addParameter(parameterRadioGroup);
		provider.addParameter(parameterCheckbox);
		provider.addParameter(parameterSwitch);
		provider.addParameter(parameterColor);

		expect(provider.getParameter(testParameterTextId)).toEqual(parameterText);
		expect(provider.getParameter(testParameterNumberId)).toEqual(parameterNumber);
		expect(provider.getParameter(testParameterSliderId)).toEqual(parameterSlider);
		expect(provider.getParameter(testParameterSelectId)).toEqual(parameterSelect);
		expect(provider.getParameter(testParameterRadioGroupId)).toEqual(parameterRadioGroup);
		expect(provider.getParameter(testParameterCheckboxId)).toEqual(parameterCheckbox);
		expect(provider.getParameter(testParameterSwitchId)).toEqual(parameterSwitch);
		expect(provider.getParameter(testParameterColorId)).toEqual(parameterColor);
	});

	it('should not add a parameter with the same id as another parameter', () => {
		provider.addParameter(parameterText);

		expect(() => provider.addParameter(parameterText)).toThrowError(/already exists/g);
	});

	it('should add a parameter before another parameter', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber).before(testParameterTextId);

		const parameterTextIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeLessThan(parameterTextIndex);
	});

	it('should not add a parameter with the same id as another parameter when adding before', () => {
		provider.addParameter(parameterCheckbox);

		expect(() => provider.addParameter(parameterCheckbox).before(testParameterCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a parameter after another parameter', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber).after(testParameterTextId);

		const parameterTextIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeGreaterThan(parameterTextIndex);
	});

	it('should not add a parameter with the same id as another parameter when adding after', () => {
		provider.addParameter(parameterCheckbox);

		expect(() => provider.addParameter(parameterCheckbox).after(testParameterCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should update a parameter', () => {
		provider.addParameter(parameterText);
		provider.updateParameter(testParameterTextId, { label: 'Updated Parameter Text' });
		expect(provider.getParameter(testParameterTextId)?.label).toBe('Updated Parameter Text');
	});

	it('should remove a parameter', () => {
		provider.addParameter(parameterColor);
		expect(provider.getParameter(testParameterColorId)).toBeDefined();

		provider.removeParameter(testParameterColorId);
		expect(provider.getParameter(testParameterColorId)).toBeUndefined();
	});

	it('should maintain the order of parameters when a parameter is removed', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber).after(testParameterTextId);
		provider.addParameter(parameterSelect).after(testParameterNumberId);
		provider.removeParameter(testParameterNumberId);

		const parameters = Array.from(provider.parameters.values());
		const parameterTextIndex = parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterSelectIndex = parameters.findIndex((ctrl) => ctrl.id === testParameterSelectId);

		expect(parameterSelectIndex).toBeGreaterThan(parameterTextIndex);
	});

	it('should move a parameter before another parameter', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber);
		provider.moveParameter(testParameterNumberId).before(testParameterTextId);

		const parameterTextIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeLessThan(parameterTextIndex);
	});

	it('should move a parameter after another parameter', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber);
		provider.moveParameter(testParameterTextId).after(testParameterNumberId);

		const parameterTextIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = provider.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterTextIndex).toBeGreaterThan(parameterNumberIndex);
	});

	it('should throw an error if the parameter to be moved does not exist', () => {
		expect(() => provider.moveParameter('nonexistentparameter').before(testParameterTextId)).toThrowError(
			/cannot find/gi,
		);
	});

	it('should return all parameters when the getter parameters is called', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber);
		provider.addParameter(parameterSelect);

		const parameters = provider.parameters;

		expect(parameters).toHaveLength(3);
		expect(parameters).toContain(parameterText);
		expect(parameters).toContain(parameterNumber);
		expect(parameters).toContain(parameterSelect);
	});

	it('should clear all parameters', () => {
		provider.addParameter(parameterText);
		provider.addParameter(parameterNumber);
		provider.addParameter(parameterSlider);
		provider.addParameter(parameterSelect);
		provider.addParameter(parameterRadioGroup);
		provider.addParameter(parameterCheckbox);
		provider.addParameter(parameterSwitch);
		provider.addParameter(parameterColor);
		expect(provider.parameters).toHaveLength(8);

		provider.clearParameters();
		expect(provider.parameters).toHaveLength(0);
	});
});
