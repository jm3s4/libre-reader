import type { LibreReader } from '../index.ts';
import { insertAfter, insertBefore } from '../internals/map.ts';
import type { LibreReaderProvider } from '../provider.ts';

type SettingsFieldCommon<ValueType> = {
	id: string;
	label: string;
	htmlLabelHint?: string;
	htmlHelpText?: string;
	value: ValueType;
	metadata?: Record<string, unknown>;
	tab?: string;
	group?: string;
	if?: (reader: LibreReader) => boolean;
};

export type SettingsFieldText = SettingsFieldCommon<string> & {
	type: 'input-text';
	placeholder?: string;
};

export type SettingsFieldNumber = SettingsFieldCommon<number> & {
	type: 'input-number';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsFieldRange = SettingsFieldCommon<number> & {
	type: 'range';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsFieldSelect = SettingsFieldCommon<string> & {
	type: 'select';
	placeholder?: string;
	options: (string | { label: string; value: string })[];
};

export type SettingsFieldRadioGroup = SettingsFieldCommon<string> & {
	type: 'radio-group';
	variant: 'radio' | 'button';
	options: (string | { label: string; value: string })[];
};

export type SettingsFieldCheckbox = SettingsFieldCommon<boolean> & {
	type: 'checkbox';
};

export type SettingsFieldSwitch = SettingsFieldCommon<boolean> & {
	type: 'switch';
};

export type SettingsFieldColor = SettingsFieldCommon<string> & {
	type: 'color';
};

export type SettingsFieldCustom<ValueType = unknown> = SettingsFieldCommon<ValueType> & {
	type: 'custom';
	render: (reader: LibreReader) => string;
	onMount?: (reader: LibreReader, element: HTMLElement) => void;
};

export type SettingsField =
	| SettingsFieldText
	| SettingsFieldNumber
	| SettingsFieldRange
	| SettingsFieldSelect
	| SettingsFieldRadioGroup
	| SettingsFieldCheckbox
	| SettingsFieldSwitch
	| SettingsFieldColor
	| SettingsFieldCustom;

export type SettingsFieldPositioning = {
	before: (beforeId: string) => void;
	after: (afterId: string) => void;
};

export class SettingsProvider {
	#reader: LibreReader;
	#settings: Map<string, SettingsField> = new Map();

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	getFields(): SettingsField[] {
		return Array.from(this.#settings.values());
	}

	getField<T = SettingsField>(id: string): T | undefined {
		return this.#settings.get(id) as T;
	}

	addField(field: SettingsField) {
		if (this.#settings.has(field.id)) {
			throw new Error(`A field with the id "${field.id}" already exists. Please use a unique id for your field.`);
		}

		const value = this.#getSafeValue(field);

		this.#settings.set(field.id, { ...field, value } as SettingsField);

		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:add', field);

		return {
			before: (beforeKey: string) => {
				this.#settings = insertBefore(this.#settings, {
					beforeKey,
					entryKey: field.id,
					entry: field,
				});
			},
			after: (afterId: string) => {
				this.#settings = insertAfter(this.#settings, {
					afterKey: afterId,
					entryKey: field.id,
					entry: field,
				});
			},
		};
	}

	updateField(id: string, partialField: Partial<Omit<SettingsField, 'id'>>) {
		const fieldToUpdate = this.#settings.get(id);
		if (!fieldToUpdate) {
			return;
		}

		const field = {
			...fieldToUpdate,
			...partialField,
		} as SettingsField;

		const value = this.#getSafeValue(field);

		this.#settings.set(id, { ...field, value } as SettingsField);

		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:update', field);
	}

	removeField(id: string) {
		this.#settings.delete(id);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:remove', id);
	}

	moveField(id: string) {
		const field = this.#settings.get(id);
		if (!field) {
			throw new Error(`Cannot find field with id "${id}".`);
		}

		this.#reader.eventManager.emit('provider:settings:move', field);

		return {
			before: (beforeId: string) => {
				this.removeField(id);
				this.addField(field).before(beforeId);
			},
			after: (afterId: string) => {
				this.removeField(id);
				this.addField(field).after(afterId);
			},
		};
	}

	clearFields() {
		this.#settings.clear();
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:clear');
	}

	#getSafeValue(field: SettingsField): SettingsField['value'] {
		let value = field.value;

		if (field.type === 'input-number' || field.type === 'range') {
			if ('min' in field && field.value < (field.min ?? 0)) {
				value = field.min ?? 0;
			}

			if ('max' in field && field.value > (field.max ?? 0)) {
				value = field.max ?? 0;
			}
		}

		return value;
	}

	#reassignMap() {
		this.#settings = new Map([...this.#settings.entries()]);
	}
}

export const provideSettings = (): LibreReaderProvider => {
	return (reader) => {
		reader.api.settings = new SettingsProvider(reader);
	};
};
