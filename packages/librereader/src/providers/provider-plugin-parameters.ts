import type { LibreReader } from '../index.ts';

type PluginParameterCommon<ValueType> = {
	id: string;
	label: string;
	labelInfoHTML?: string;
	value: ValueType;
	metadata?: Record<string, string>;
	if?: (reader: LibreReader) => boolean;
	onChange?: (event: Event, reader: LibreReader) => void;
};

export type PluginParameterText = PluginParameterCommon<string> & {
	type: 'text';
	placeholder?: string;
};

export type PluginParameterNumber = PluginParameterCommon<number> & {
	type: 'number';
	min?: number;
	max?: number;
	step?: number;
};

export type PluginParameterSlider = PluginParameterCommon<number[]> & {
	type: 'slider';
	min?: number;
	max?: number;
	step?: number;
};

export type PluginParameterSelect = PluginParameterCommon<string> & {
	type: 'select';
	placeholder?: string;
	options: (string | { label: string; value: string })[];
};

export type PluginParameterRadioGroup = PluginParameterCommon<string> & {
	type: 'radio-group';
	options: (string | { label: string; value: string })[];
};

export type PluginParameterCheckbox = PluginParameterCommon<boolean> & {
	type: 'checkbox';
};

export type PluginParameterSwitch = PluginParameterCommon<boolean> & {
	type: 'switch';
};

export type PluginParameterColor = PluginParameterCommon<string> & {
	type: 'color';
};

export type PluginParameter =
	| PluginParameterText
	| PluginParameterNumber
	| PluginParameterSlider
	| PluginParameterSelect
	| PluginParameterRadioGroup
	| PluginParameterCheckbox
	| PluginParameterSwitch
	| PluginParameterColor;

export type PluginParameterPositioning = {
	before: (beforeId: string) => void;
	after: (afterId: string) => void;
};

export interface ProviderPluginParameters {
	parameters: PluginParameter[];
	getParameter<T extends PluginParameter = PluginParameter>(id: string): T | undefined;
	addParameter(parameter: PluginParameter): PluginParameterPositioning;
	updateParameter(id: string, parameter: Partial<Omit<PluginParameter, 'id'>>): void;
	removeParameter(id: string): void;
	moveParameter(id: string): PluginParameterPositioning;
	clearParameters(): void;
}

export function isPluginParameterText(parameter: PluginParameter): parameter is PluginParameterText {
	return parameter.type === 'text';
}

export function isPluginParameterNumber(parameter: PluginParameter): parameter is PluginParameterNumber {
	return parameter.type === 'number';
}

export function isPluginParameterSlider(parameter: PluginParameter): parameter is PluginParameterSlider {
	return parameter.type === 'slider';
}

export function isPluginParameterSelect(parameter: PluginParameter): parameter is PluginParameterSelect {
	return parameter.type === 'select';
}

export function isPluginParameterRadioGroup(parameter: PluginParameter): parameter is PluginParameterRadioGroup {
	return parameter.type === 'radio-group';
}

export function isPluginParameterCheckbox(parameter: PluginParameter): parameter is PluginParameterCheckbox {
	return parameter.type === 'checkbox';
}

export function isPluginParameterSwitch(parameter: PluginParameter): parameter is PluginParameterSwitch {
	return parameter.type === 'switch';
}

export function isPluginParameterColor(parameter: PluginParameter): parameter is PluginParameterColor {
	return parameter.type === 'color';
}

export function isParameter(parameter: PluginParameter): parameter is PluginParameter {
	return (
		isPluginParameterText(parameter) ||
		isPluginParameterNumber(parameter) ||
		isPluginParameterSlider(parameter) ||
		isPluginParameterSelect(parameter) ||
		isPluginParameterRadioGroup(parameter) ||
		isPluginParameterCheckbox(parameter) ||
		isPluginParameterSwitch(parameter) ||
		isPluginParameterColor(parameter)
	);
}

export function assertIsParameter(parameter: PluginParameter): asserts parameter is PluginParameter {
	if (!isParameter(parameter)) {
		throw new Error('The provided value is not a valid parameter');
	}
}
