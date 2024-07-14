import type { LibreReader } from './reader.ts';
import { DB_STORE_SETTINGS, type LibreReaderStorageManager, type StoreSettingsEntry } from './storage.ts';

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
	persist?: boolean;
	if?: (reader: LibreReader) => boolean;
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

	getEntriesFromStorage(): Promise<StoreSettingsEntry[]> {
		return this.#readerStorage.getAll<StoreSettingsEntry>({
			store: DB_STORE_SETTINGS,
		});
	}

	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined {
		return this.#settingsEntries.get(id) as T;
	}

	getEntryFromStorage(id: string): Promise<StoreSettingsEntry | undefined> {
		return this.#readerStorage.get<StoreSettingsEntry>({
			store: DB_STORE_SETTINGS,
			key: id,
		});
	}

	getEntryValue<T extends SettingsEntryValue = SettingsEntryValue>(id: string): T {
		const entry = this.#settingsEntries.get(id);
		return entry?.value as T;
	}

	async sync({ emit = true, omitIds = [] }: SettingsSyncOptions = {}) {
		const storedEntries = await this.#readerStorage.getAll<StoreSettingsEntry>({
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
	): Promise<void> {
		if (this.#settingsEntries.has(entry.id)) {
			throw new Error(`A entry with the id "${entry.id}" already exists. Please use a unique id for your entry.`);
		}

		const safeEntry = this.#getSafeEntry(entry);

		this.#settingsEntries.set(safeEntry.id, safeEntry);

		if (persist && safeEntry.persist) {
			await this.#readerStorage.put<StoreSettingsEntry>({
				store: DB_STORE_SETTINGS,
				key: safeEntry.id,
				value: {
					id: safeEntry.id,
					value: safeEntry.value,
					metadata: safeEntry.metadata ?? {},
				},
			});
		}

		if (emit) {
			this.#reader.emit('settings:add', safeEntry);
		}

		return Promise.resolve();
	}

	async updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		{ emit = true, persist = true }: SettingsEntryUpdateOptions = {},
	): Promise<void> {
		const entryToUpdate = this.#settingsEntries.get(id);
		if (!entryToUpdate) {
			return Promise.resolve();
		}

		const entry = {
			...entryToUpdate,
			...partialEntry,
		} as SettingsEntry;

		const safeEntry = this.#getSafeEntry(entry);

		this.#settingsEntries.set(id, safeEntry);

		if (persist && entry.persist) {
			await this.#readerStorage.put<StoreSettingsEntry>({
				store: DB_STORE_SETTINGS,
				key: safeEntry.id,
				value: {
					id: safeEntry.id,
					value: safeEntry.value,
					metadata: safeEntry.metadata ?? {},
				},
			});
		}

		if (emit) {
			this.#reader.emit('settings:update', safeEntry);
		}

		return Promise.resolve();
	}

	async remove(
		predicate: (entry: SettingsEntry) => boolean,
		{ emit = true, persist = true }: SettingsEntryRemoveOptions = {},
	): Promise<void> {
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

		return Promise.resolve();
	}

	async clearEntries({ emit = true, persist = true }: SettingsEntryClearOptions = {}): Promise<void> {
		for (const { id } of this.#settingsEntries.values()) {
			await this.remove((entry) => entry.id === id, { emit, persist });
		}

		if (emit) {
			this.#reader.emit('settings:clear');
		}

		return Promise.resolve();
	}

	#getSafeEntry(entry: SettingsEntry): SettingsEntry {
		const value = this.#getSafeValue(entry);
		const persist = entry.persist ?? true;
		return { ...entry, value, persist } as SettingsEntry;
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
