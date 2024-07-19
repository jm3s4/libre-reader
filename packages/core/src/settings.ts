import type { ILibreReaderEvents } from './events.ts';

type SettingsEntryType =
	| 'text'
	| 'number'
	| 'range'
	| 'select'
	| 'radio-group'
	| 'checkbox'
	| 'switch'
	| 'color'
	| 'custom';

type SettingsEntryValue = unknown;

type SettingsEntryCommon<EntryType extends SettingsEntryType, ValueType extends SettingsEntryValue> = {
	type: EntryType;
	value: ValueType;
	id: string;
	label: string;
	htmlLabelHint?: string;
	htmlHelpText?: string;
	metadata?: Record<string, string>;
	tab?: string;
	group?: string;
	if?: () => boolean;
};

export type SettingsEntryText = SettingsEntryCommon<'text', string> & {
	placeholder?: string;
};

export type SettingsEntryNumber = SettingsEntryCommon<'number', number> & {
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsEntryRange = SettingsEntryCommon<'range', number> & {
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsEntrySelect = SettingsEntryCommon<'select', string> & {
	placeholder?: string;
	options: { label: string; value: string; metadata?: Record<string, unknown> }[];
};

export type SettingsEntryRadioGroup = SettingsEntryCommon<'radio-group', string> & {
	variant: 'radio' | 'button';
	options: { label: string; value: string; metadata?: Record<string, unknown> }[];
};

export type SettingsEntryCheckbox = SettingsEntryCommon<'checkbox', boolean>;

export type SettingsEntrySwitch = SettingsEntryCommon<'switch', boolean>;

export type SettingsEntryColor = SettingsEntryCommon<'color', string>;

export type SettingsEntryCustom<ValueType = unknown> = SettingsEntryCommon<'custom', ValueType> & {
	render?: () => string;
	onMount?: (element: HTMLElement) => void;
};

export type SettingsEntry =
	| SettingsEntryText
	| SettingsEntryNumber
	| SettingsEntryRange
	| SettingsEntrySelect
	| SettingsEntryRadioGroup
	| SettingsEntryCheckbox
	| SettingsEntrySwitch
	| SettingsEntryColor
	| SettingsEntryCustom;

type SettingsEntryCommonOptions = {
	emit?: boolean;
};

type SettingsEntryAddOptions = SettingsEntryCommonOptions;

type SettingsEntryUpdateOptions = SettingsEntryCommonOptions;

type SettingsEntryRemoveOptions = SettingsEntryCommonOptions;

export type StoreSettingsEntry<ValueType = unknown> = Required<
	Pick<SettingsEntry, 'id' | 'metadata'> & { value: ValueType }
>;

export interface ILibreReaderSettings {
	getEntries(): SettingsEntry[];
	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined;
	getEntryValue<T extends SettingsEntryValue = unknown>(id: string): T;
	addEntry<T extends SettingsEntry = SettingsEntry>(entry: T, options?: SettingsEntryAddOptions): void;
	updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		options?: SettingsEntryUpdateOptions,
	): void;
	deleteEntry(predicate: (entry: SettingsEntry) => boolean, options?: SettingsEntryRemoveOptions): void;
}

export class LibreReaderSettings implements ILibreReaderSettings {
	#events: ILibreReaderEvents;
	#entries = new Map<string, SettingsEntry>();

	constructor(events: ILibreReaderEvents) {
		this.#events = events;
	}

	getEntries(): SettingsEntry[] {
		return Array.from(this.#entries.values());
	}

	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined {
		return this.#entries.get(id) as T;
	}

	getEntryValue<T extends SettingsEntryValue = unknown>(id: string): T {
		return this.#entries.get(id)?.value as T;
	}

	addEntry<T extends SettingsEntry = SettingsEntry>(entry: T, options?: SettingsEntryAddOptions): void {
		const { emit = true } = options ?? {};

		if (this.#entries.has(entry.id)) {
			throw new Error(`A entry with the id "${entry.id}" already exists. Please use a unique id for your entry.`);
		}

		const safeEntry = this.#getSafeEntry(entry);

		this.#entries.set(safeEntry.id, safeEntry);

		if (emit) {
			this.#events.emit('settings:add', safeEntry);
		}
	}

	updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		options?: SettingsEntryUpdateOptions,
	): void {
		const { emit = true } = options ?? {};

		const entryToUpdate = this.#entries.get(id);
		if (!entryToUpdate) {
			return;
		}

		const safeEntry = this.#getSafeEntry({ ...entryToUpdate, ...partialEntry });

		this.#entries.set(safeEntry.id, safeEntry);

		if (emit) {
			this.#events.emit('settings:update', safeEntry);
		}
	}

	deleteEntry(predicate: (entry: SettingsEntry) => boolean, options?: SettingsEntryRemoveOptions): Promise<void> {
		const { emit = true } = options ?? {};

		const entriesIds = this.getEntries()
			.filter(predicate)
			.map((entry) => entry.id);

		for (const id of entriesIds) {
			this.#entries.delete(id);
		}

		if (emit) {
			this.#events.emit('settings:delete', entriesIds);
		}

		return Promise.resolve();
	}

	#getSafeEntry = (entry: SettingsEntry): SettingsEntry => {
		const value = this.#getSafeValue(entry);
		return { ...entry, value } as SettingsEntry;
	};

	#getSafeValue = (entry: SettingsEntry): SettingsEntry['value'] => {
		let value = entry.value;

		if (entry.type === 'number' || entry.type === 'range') {
			if ('min' in entry && entry.value < (entry.min ?? 0)) {
				value = entry.min ?? 0;
			}

			if ('max' in entry && entry.value > (entry.max ?? 0)) {
				value = entry.max ?? 0;
			}
		}

		return value;
	};
}
