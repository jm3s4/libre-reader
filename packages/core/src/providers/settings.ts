import type { LibreReader } from '../index.ts';
import { insertAfter, insertBefore } from '../internals/map.ts';
import type { LibreReaderProvider } from '../provider.ts';

type SettingCommon<ValueType> = {
	id: string;
	label: string;
	htmlLabelHint?: string;
	htmlHelpText?: string;
	value: ValueType;
	metadata?: Record<string, string>;
	tab?: string;
	group?: string;
	if?: (reader: LibreReader) => boolean;
	onChange?: (event: Event, reader: LibreReader) => void;
};

export type SettingText = SettingCommon<string> & {
	type: 'input-text';
	placeholder?: string;
};

export type SettingNumber = SettingCommon<number> & {
	type: 'input-number';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingRange = SettingCommon<number> & {
	type: 'range';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingSelect = SettingCommon<string> & {
	type: 'select';
	placeholder?: string;
	options: (string | { label: string; value: string })[];
};

export type SettingRadioGroup = SettingCommon<string> & {
	type: 'radio-group';
	variant: 'radio' | 'button';
	options: (string | { label: string; value: string })[];
};

export type SettingCheckbox = SettingCommon<boolean> & {
	type: 'checkbox';
};

export type SettingSwitch = SettingCommon<boolean> & {
	type: 'switch';
};

export type SettingColor = SettingCommon<string> & {
	type: 'color';
};

export type Setting =
	| SettingText
	| SettingNumber
	| SettingRange
	| SettingSelect
	| SettingRadioGroup
	| SettingCheckbox
	| SettingSwitch
	| SettingColor;

export type SettingPositioning = {
	before: (beforeId: string) => void;
	after: (afterId: string) => void;
};

export function isSettingInputText(Setting: Setting): Setting is SettingText {
	return Setting.type === 'input-text';
}

export function isSettingInputNumber(Setting: Setting): Setting is SettingNumber {
	return Setting.type === 'input-number';
}

export function isSettingRange(Setting: Setting): Setting is SettingRange {
	return Setting.type === 'range';
}

export function isSettingSelect(Setting: Setting): Setting is SettingSelect {
	return Setting.type === 'select';
}

export function isSettingRadioGroup(Setting: Setting): Setting is SettingRadioGroup {
	return Setting.type === 'radio-group';
}

export function isSettingCheckbox(Setting: Setting): Setting is SettingCheckbox {
	return Setting.type === 'checkbox';
}

export function isSettingSwitch(Setting: Setting): Setting is SettingCheckbox {
	return Setting.type === 'switch';
}

export function isSettingColor(Setting: Setting): Setting is SettingColor {
	return Setting.type === 'color';
}

export function isSetting(Setting: Setting): Setting is Setting {
	return (
		isSettingInputText(Setting) ||
		isSettingInputNumber(Setting) ||
		isSettingRange(Setting) ||
		isSettingSelect(Setting) ||
		isSettingRadioGroup(Setting) ||
		isSettingCheckbox(Setting) ||
		isSettingSwitch(Setting) ||
		isSettingColor(Setting)
	);
}

export function assertIsSetting(Setting: Setting): asserts Setting is Setting {
	if (!isSetting(Setting)) {
		throw new Error('The provided value is not a valid Setting');
	}
}

export class SettingsProvider {
	#reader: LibreReader;
	#settings: Map<string, Setting> = new Map();

	get settings() {
		return Array.from(this.#settings.values());
	}

	constructor(reader: LibreReader) {
		this.#reader = reader;
	}

	getSetting<T extends Setting = Setting>(id: string): T | undefined {
		return this.#settings.get(id) as T;
	}

	addSetting(Setting: Setting) {
		if (this.#settings.has(Setting.id)) {
			throw new Error(
				`A Setting with the id "${Setting.id}" already exists. Please use a unique id for your Setting.`,
			);
		}

		this.#settings.set(Setting.id, Setting);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:add', Setting);

		return {
			before: (beforeKey: string) => {
				this.#settings = insertBefore(this.#settings, {
					beforeKey,
					entryKey: Setting.id,
					entry: Setting,
				});
			},
			after: (afterId: string) => {
				this.#settings = insertAfter(this.#settings, {
					afterKey: afterId,
					entryKey: Setting.id,
					entry: Setting,
				});
			},
		};
	}

	updateSetting(id: string, Setting: Partial<Omit<Setting, 'id'>>) {
		const SettingToUpdate = this.#settings.get(id);
		if (!SettingToUpdate) {
			return;
		}

		this.#settings.set(id, { ...SettingToUpdate, ...Setting } as Setting);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:update', Setting);
	}

	removeSetting(id: string) {
		this.#settings.delete(id);
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:remove', id);
	}

	moveSetting(id: string) {
		const Setting = this.#settings.get(id);
		if (!Setting) {
			throw new Error(`Cannot find Setting with id "${id}".`);
		}

		this.#reader.eventManager.emit('provider:settings:move', Setting);

		return {
			before: (beforeId: string) => {
				this.removeSetting(id);
				this.addSetting(Setting).before(beforeId);
			},
			after: (afterId: string) => {
				this.removeSetting(id);
				this.addSetting(Setting).after(afterId);
			},
		};
	}

	clearSettings() {
		this.#settings.clear();
		this.#reassignMap();

		this.#reader.eventManager.emit('provider:settings:clear');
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
