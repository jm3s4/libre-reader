import type { LibreReader } from './reader.ts';
import { DB_STORE_SETTINGS, type LibreReaderStorageManager } from './storage.ts';

type SettingsEntryCommon<ValueType> = {
	id: string;
	label: string;
	htmlLabelHint?: string;
	htmlHelpText?: string;
	value: ValueType;
	metadata?: Record<string, string>;
	tab?: string;
	group?: string;
	if?: (reader: LibreReader) => boolean;
};

export type SettingsEntryText = SettingsEntryCommon<string> & {
	type: 'text';
	placeholder?: string;
};

export type SettingsEntryNumber = SettingsEntryCommon<number> & {
	type: 'number';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsEntryRange = SettingsEntryCommon<number> & {
	type: 'range';
	min?: number;
	max?: number;
	step?: number;
};

export type SettingsEntrySelect = SettingsEntryCommon<string> & {
	type: 'select';
	placeholder?: string;
	options: (string | { label: string; value: string })[];
};

export type SettingsEntryRadioGroup = SettingsEntryCommon<string> & {
	type: 'radio-group';
	variant: 'radio' | 'button';
	options: (string | { label: string; value: string })[];
};

export type SettingsEntryCheckbox = SettingsEntryCommon<boolean> & {
	type: 'checkbox';
};

export type SettingsEntrySwitch = SettingsEntryCommon<boolean> & {
	type: 'switch';
};

export type SettingsEntryColor = SettingsEntryCommon<string> & {
	type: 'color';
};

export type SettingsEntryCustom<ValueType = unknown> = SettingsEntryCommon<ValueType> & {
	type: 'custom';
	render?: (reader: LibreReader) => string;
	onMount?: (reader: LibreReader, element: HTMLElement) => void;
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

export type SettingsEntryPositioning = {
	before: (beforeId: string) => void;
	after: (afterId: string) => void;
};

type SettingsEntryCommonOptions = {
	emit?: boolean;
	persist?: boolean;
};

export type SettingsSyncOptions = Pick<SettingsEntryCommonOptions, 'emit'> & { omitIds?: string[] };

export type SettingsEntryAddOptions = SettingsEntryCommonOptions;

export type SettingsEntryUpdateOptions = SettingsEntryCommonOptions;

export type SettingsEntryRemoveOptions = SettingsEntryCommonOptions;

export type SettingsEntryClearOptions = SettingsEntryCommonOptions;

export type SettingsEntryStore<ValueType extends SettingsEntry['value'] = SettingsEntry['value']> = Required<
	Pick<SettingsEntry, 'id' | 'metadata'> & { value: ValueType }
>;

export class LibreReaderSettingsManager {
	#reader: LibreReader;
	#readerStorage: LibreReaderStorageManager;
	#settingsEntries: Map<string, SettingsEntry> = new Map();

	constructor(reader: LibreReader, readerStorage: LibreReaderStorageManager) {
		this.#reader = reader;
		this.#readerStorage = readerStorage;

		this.sync();
	}

	getEntries(): SettingsEntry[] {
		return Array.from(this.#settingsEntries.values());
	}

	getEntriesFromStorage(): Promise<SettingsEntryStore[]> {
		return this.#readerStorage.getAll<SettingsEntryStore>({
			store: DB_STORE_SETTINGS,
		});
	}

	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined {
		return this.#settingsEntries.get(id) as T;
	}

	async sync({ emit = true, omitIds = [] }: SettingsSyncOptions = {}) {
		const storedEntries = await this.#readerStorage.getAll<SettingsEntryStore>({
			store: DB_STORE_SETTINGS,
		});

		for (const storedEntry of storedEntries) {
			if (omitIds.includes(storedEntry.id)) {
				continue;
			}

			const entry = this.#settingsEntries.get(storedEntry.id);
			if (!entry) {
				continue;
			}

			this.#settingsEntries.set(entry.id, { ...entry, value: storedEntry.value } as SettingsEntry);
		}

		if (emit) {
			this.#reader.emit('settings:sync');
		}
	}

	async addEntry<T extends SettingsEntry = SettingsEntry>(
		entry: T,
		{ emit = true, persist = true }: SettingsEntryAddOptions = {},
	) {
		if (this.#settingsEntries.has(entry.id)) {
			throw new Error(`A entry with the id "${entry.id}" already exists. Please use a unique id for your entry.`);
		}

		const value = this.#getSafeValue(entry);

		this.#settingsEntries.set(entry.id, { ...entry, value } as SettingsEntry);

		if (persist) {
			await this.#readerStorage.put<SettingsEntryStore>({
				store: DB_STORE_SETTINGS,
				key: entry.id,
				value: {
					id: entry.id,
					value,
					metadata: entry.metadata ?? {},
				},
			});
		}

		if (emit) {
			this.#reader.emit('settings:add', entry);
		}
	}

	async updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		{ emit = true, persist = true }: SettingsEntryUpdateOptions = {},
	) {
		const entryToUpdate = this.#settingsEntries.get(id);
		if (!entryToUpdate) {
			return;
		}

		const entry = {
			...entryToUpdate,
			...partialEntry,
		} as SettingsEntry;

		const value = this.#getSafeValue(entry);

		this.#settingsEntries.set(id, { ...entry, value } as SettingsEntry);

		if (persist) {
			await this.#readerStorage.put<SettingsEntryStore>({
				store: DB_STORE_SETTINGS,
				key: id,
				value: {
					id,
					value,
					metadata: entry.metadata ?? {},
				},
			});
		}

		if (emit) {
			this.#reader.emit('settings:update', entry);
		}
	}

	async remove(
		predicate: (entry: SettingsEntry) => boolean,
		{ emit = true, persist = true }: SettingsEntryRemoveOptions = {},
	) {
		const entriesToRemove = this.getEntries().filter(predicate);

		for (const entry of entriesToRemove) {
			this.#settingsEntries.delete(entry.id);

			if (persist) {
				await this.#readerStorage.delete({
					store: DB_STORE_SETTINGS,
					key: entry.id,
				});
			}
		}

		if (emit) {
			this.#reader.emit('settings:remove', entriesToRemove);
		}
	}

	async clearEntries({ emit = true, persist = true }: SettingsEntryClearOptions = {}) {
		for (const { id } of this.#settingsEntries.values()) {
			await this.remove((entry) => entry.id === id, { emit, persist });
		}

		if (emit) {
			this.#reader.emit('settings:clear');
		}
	}

	#getSafeValue(entry: SettingsEntry): SettingsEntry['value'] {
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
	}
}
