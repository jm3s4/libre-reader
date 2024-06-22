import type { LibreReader } from '../index.ts';

type ParameterCommon<ValueType> = {
	id: string;
	label: string;
	labelInfoHTML?: string;
	value: ValueType;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
	onChange?: (event: Event, reader: LibreReader) => void;
};

export type ParameterText = ParameterCommon<string> & {
	type: 'text';
	placeholder?: string;
};

export type ParameterNumber = ParameterCommon<number> & {
	type: 'number';
	min?: number;
	max?: number;
	step?: number;
};

export type ParameterSlider = ParameterCommon<number[]> & {
	type: 'slider';
	min?: number;
	max?: number;
	step?: number;
};

export type ParameterSelect = ParameterCommon<string> & {
	type: 'select';
	placeholder?: string;
	options: (string | { label: string; value: string })[];
};

export type ParameterRadioGroup = ParameterCommon<string> & {
	type: 'radio-group';
	options: (string | { label: string; value: string })[];
};

export type ParameterCheckbox = ParameterCommon<boolean> & {
	type: 'checkbox';
};

export type ParameterSwitch = ParameterCommon<boolean> & {
	type: 'switch';
};

export type ParameterColor = ParameterCommon<string> & {
	type: 'color';
};

export type Parameter =
	| ParameterText
	| ParameterNumber
	| ParameterSlider
	| ParameterSelect
	| ParameterRadioGroup
	| ParameterCheckbox
	| ParameterSwitch
	| ParameterColor;

export type ParameterPositioning = {
	before: (beforeId: string) => void;
	after: (afterId: string) => void;
};

export interface ProviderParameters {
	parameters: Parameter[];
	getParameter<T extends Parameter = Parameter>(id: string): T | undefined;
	addParameter(parameter: Parameter): ParameterPositioning;
	updateParameter(id: string, parameter: Partial<Omit<Parameter, 'id'>>): void;
	removeParameter(id: string): void;
	moveParameter(id: string): ParameterPositioning;
	clearParameters(): void;
}

export function isParameterText(parameter: Parameter): parameter is ParameterText {
	return parameter.type === 'text';
}

export function isParameterNumber(parameter: Parameter): parameter is ParameterNumber {
	return parameter.type === 'number';
}

export function isParameterSlider(parameter: Parameter): parameter is ParameterSlider {
	return parameter.type === 'slider';
}

export function isParameterSelect(parameter: Parameter): parameter is ParameterSelect {
	return parameter.type === 'select';
}

export function isParameterRadioGroup(parameter: Parameter): parameter is ParameterRadioGroup {
	return parameter.type === 'radio-group';
}

export function isParameterCheckbox(parameter: Parameter): parameter is ParameterCheckbox {
	return parameter.type === 'checkbox';
}

export function isParameterSwitch(parameter: Parameter): parameter is ParameterSwitch {
	return parameter.type === 'switch';
}

export function isParameterColor(parameter: Parameter): parameter is ParameterColor {
	return parameter.type === 'color';
}

export function isParameter(parameter: Parameter): parameter is Parameter {
	return (
		isParameterText(parameter) ||
		isParameterNumber(parameter) ||
		isParameterSlider(parameter) ||
		isParameterSelect(parameter) ||
		isParameterRadioGroup(parameter) ||
		isParameterCheckbox(parameter) ||
		isParameterSwitch(parameter) ||
		isParameterColor(parameter)
	);
}

export function assertIsParameter(parameter: Parameter): asserts parameter is Parameter {
	if (!isParameter(parameter)) {
		throw new Error('The provided value is not a valid parameter');
	}
}
