import type { LibreReader } from '../index.ts';
import { insertAfter, insertBefore } from '../internals/map.ts';
import type { LibreReaderProvider } from '../provider.ts';

type ParameterCommon<ValueType> = {
	id: string;
	label: string;
	htmlLabelHint?: string;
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

export class ParametersProvider {
	#reader: LibreReader;
	#parameters: Map<string, Parameter> = new Map();

	get parameters() {
		return Array.from(this.#parameters.values());
	}

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	getParameter<T extends Parameter = Parameter>(id: string): T | undefined {
		return this.#parameters.get(id) as T;
	}

	addParameter(parameter: Parameter) {
		if (this.#parameters.has(parameter.id)) {
			throw new Error(
				`A parameter with the id "${parameter.id}" already exists. Please use a unique id for your parameter.`,
			);
		}

		this.#parameters.set(parameter.id, parameter);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:parameters:add', parameter);

		return {
			before: (beforeKey: string) => {
				this.#parameters = insertBefore(this.#parameters, {
					beforeKey,
					entryKey: parameter.id,
					entry: parameter,
				});
			},
			after: (afterId: string) => {
				this.#parameters = insertAfter(this.#parameters, {
					afterKey: afterId,
					entryKey: parameter.id,
					entry: parameter,
				});
			},
		};
	}

	updateParameter(id: string, parameter: Partial<Omit<Parameter, 'id'>>) {
		const parameterToUpdate = this.#parameters.get(id);
		if (!parameterToUpdate) {
			return;
		}

		this.#parameters.set(id, { ...parameterToUpdate, ...parameter } as Parameter);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:parameters:update', parameter);
	}

	removeParameter(id: string) {
		this.#parameters.delete(id);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:parameters:remove', id);
	}

	moveParameter(id: string) {
		const parameter = this.#parameters.get(id);
		if (!parameter) {
			throw new Error(`Cannot find parameter with id "${id}".`);
		}

		this.#reader.eventManager.emit('provider:parameters:move', parameter);

		return {
			before: (beforeId: string) => {
				this.removeParameter(id);
				this.addParameter(parameter).before(beforeId);
			},
			after: (afterId: string) => {
				this.removeParameter(id);
				this.addParameter(parameter).after(afterId);
			},
		};
	}

	clearParameters() {
		this.#parameters.clear();
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:parameters:clear');
	}

	#reassignMap() {
		this.#parameters = new Map([...this.#parameters.entries()]);
	}
}

export const provideParameters = (): LibreReaderProvider => {
	return (reader) => {
		reader.api.parameters = new ParametersProvider(reader);
	};
};
