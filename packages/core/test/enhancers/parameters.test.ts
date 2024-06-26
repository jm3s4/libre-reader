import { beforeEach, describe, expect, it } from 'vitest';
import { type Parameter, ParametersEnhancer, withParameters } from '../../src/enhancers/parameters.ts';
import { createReader } from '../../src/factory.ts';
import type { LibreReader } from '../../src/reader.ts';

const testParameterTextId = 'test-parameter-text-id';
const testParameterNumberId = 'test-parameter-number-id';
const testParameterSliderId = 'test-parameter-slider-id';
const testParameterSelectId = 'test-parameter-select-id';
const testParameterRadioGroupId = 'test-parameter-radio-group-id';
const testParameterCheckboxId = 'test-parameter-checkbox-id';
const testParameterSwitchId = 'test-parameter-switch-id';
const testParameterColorId = 'test-parameter-color-id';

describe('ParametersEnhancer', () => {
	let reader: LibreReader;
	let enhancer: ParametersEnhancer;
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

		enhancer = new ParametersEnhancer();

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

	it('should create an ParametersEnhancer instance in the reader when the enhancer is used', () => {
		withParameters()(reader);

		expect(reader.api.parameters).toBeInstanceOf(ParametersEnhancer);
	});

	it('should add a parameter of each type', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber);
		enhancer.addParameter(parameterSlider);
		enhancer.addParameter(parameterSelect);
		enhancer.addParameter(parameterRadioGroup);
		enhancer.addParameter(parameterCheckbox);
		enhancer.addParameter(parameterSwitch);
		enhancer.addParameter(parameterColor);

		expect(enhancer.getParameter(testParameterTextId)).toEqual(parameterText);
		expect(enhancer.getParameter(testParameterNumberId)).toEqual(parameterNumber);
		expect(enhancer.getParameter(testParameterSliderId)).toEqual(parameterSlider);
		expect(enhancer.getParameter(testParameterSelectId)).toEqual(parameterSelect);
		expect(enhancer.getParameter(testParameterRadioGroupId)).toEqual(parameterRadioGroup);
		expect(enhancer.getParameter(testParameterCheckboxId)).toEqual(parameterCheckbox);
		expect(enhancer.getParameter(testParameterSwitchId)).toEqual(parameterSwitch);
		expect(enhancer.getParameter(testParameterColorId)).toEqual(parameterColor);
	});

	it('should not add a parameter with the same id as another parameter', () => {
		enhancer.addParameter(parameterText);

		expect(() => enhancer.addParameter(parameterText)).toThrowError(/already exists/g);
	});

	it('should add a parameter before another parameter', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber).before(testParameterTextId);

		const parameterTextIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeLessThan(parameterTextIndex);
	});

	it('should not add a parameter with the same id as another parameter when adding before', () => {
		enhancer.addParameter(parameterCheckbox);

		expect(() => enhancer.addParameter(parameterCheckbox).before(testParameterCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should add a parameter after another parameter', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber).after(testParameterTextId);

		const parameterTextIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeGreaterThan(parameterTextIndex);
	});

	it('should not add a parameter with the same id as another parameter when adding after', () => {
		enhancer.addParameter(parameterCheckbox);

		expect(() => enhancer.addParameter(parameterCheckbox).after(testParameterCheckboxId)).toThrowError(
			/already exists/gi,
		);
	});

	it('should update a parameter', () => {
		enhancer.addParameter(parameterText);
		enhancer.updateParameter(testParameterTextId, { label: 'Updated Parameter Text' });
		expect(enhancer.getParameter(testParameterTextId)?.label).toBe('Updated Parameter Text');
	});

	it('should remove a parameter', () => {
		enhancer.addParameter(parameterColor);
		expect(enhancer.getParameter(testParameterColorId)).toBeDefined();

		enhancer.removeParameter(testParameterColorId);
		expect(enhancer.getParameter(testParameterColorId)).toBeUndefined();
	});

	it('should maintain the order of parameters when a parameter is removed', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber).after(testParameterTextId);
		enhancer.addParameter(parameterSelect).after(testParameterNumberId);
		enhancer.removeParameter(testParameterNumberId);

		const parameters = Array.from(enhancer.parameters.values());
		const parameterTextIndex = parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterSelectIndex = parameters.findIndex((ctrl) => ctrl.id === testParameterSelectId);

		expect(parameterSelectIndex).toBeGreaterThan(parameterTextIndex);
	});

	it('should move a parameter before another parameter', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber);
		enhancer.moveParameter(testParameterNumberId).before(testParameterTextId);

		const parameterTextIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterNumberIndex).toBeLessThan(parameterTextIndex);
	});

	it('should move a parameter after another parameter', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber);
		enhancer.moveParameter(testParameterTextId).after(testParameterNumberId);

		const parameterTextIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterTextId);
		const parameterNumberIndex = enhancer.parameters.findIndex((ctrl) => ctrl.id === testParameterNumberId);

		expect(parameterTextIndex).toBeGreaterThan(parameterNumberIndex);
	});

	it('should throw an error if the parameter to be moved does not exist', () => {
		expect(() => enhancer.moveParameter('nonexistentparameter').before(testParameterTextId)).toThrowError(
			/cannot find/gi,
		);
	});

	it('should return all parameters when the getter parameters is called', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber);
		enhancer.addParameter(parameterSelect);

		const parameters = enhancer.parameters;

		expect(parameters).toHaveLength(3);
		expect(parameters).toContain(parameterText);
		expect(parameters).toContain(parameterNumber);
		expect(parameters).toContain(parameterSelect);
	});

	it('should clear all parameters', () => {
		enhancer.addParameter(parameterText);
		enhancer.addParameter(parameterNumber);
		enhancer.addParameter(parameterSlider);
		enhancer.addParameter(parameterSelect);
		enhancer.addParameter(parameterRadioGroup);
		enhancer.addParameter(parameterCheckbox);
		enhancer.addParameter(parameterSwitch);
		enhancer.addParameter(parameterColor);
		expect(enhancer.parameters).toHaveLength(8);

		enhancer.clearParameters();
		expect(enhancer.parameters).toHaveLength(0);
	});
});
