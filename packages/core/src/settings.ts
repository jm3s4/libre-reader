import type { ILibreReaderHooks } from './hooks.ts';
import type { ILibreReaderStorage } from './storage.ts';

export interface ILibreReaderSettings {
	getEntries(): SettingsEntry[];
	getEntriesFromStorage(): Promise<StoreSettingsEntry[]>;
	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined;
	getEntryFromStorage(id: string): Promise<StoreSettingsEntry | undefined>;
	getEntryValue<T extends SettingsEntryValue = SettingsEntryValue>(id: string): T;
	addEntry<T extends SettingsEntry = SettingsEntry>(entry: T, options?: SettingsEntryAddOptions): Promise<void>;
	updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		options?: SettingsEntryUpdateOptions,
	): Promise<void>;
	deleteEntry(predicate: (entry: SettingsEntry) => boolean, options?: SettingsEntryRemoveOptions): Promise<void>;
	sync(options?: SettingsSyncOptions): Promise<void>;
}

export interface ILibreReaderSettingsDependencies {
	storage: ILibreReaderStorage;
	hooks: ILibreReaderHooks;
}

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
	persist?: boolean;
};

export type SettingsSyncOptions = Pick<SettingsEntryCommonOptions, 'emit'> & { omitIds?: string[] };

export type SettingsEntryAddOptions = SettingsEntryCommonOptions;

export type SettingsEntryUpdateOptions = SettingsEntryCommonOptions;

export type SettingsEntryRemoveOptions = SettingsEntryCommonOptions;

export type SettingsEntryClearOptions = SettingsEntryCommonOptions;

export type StoreSettingsEntry<ValueType = unknown> = Required<
	Pick<SettingsEntry, 'id' | 'metadata'> & { value: ValueType }
>;

const STORE = 'settings';

class LibreReaderSettingsFactory implements ILibreReaderSettings {
	#dependencies: ILibreReaderSettingsDependencies;
	#entries = new Map<string, SettingsEntry>();

	constructor(dependencies: ILibreReaderSettingsDependencies) {
		this.#dependencies = dependencies;
	}

	getEntries(): SettingsEntry[] {
		return Array.from(this.#entries.values());
	}

	getEntriesFromStorage(): Promise<StoreSettingsEntry[]> {
		return this.#dependencies.storage.getAll<StoreSettingsEntry>(STORE);
	}

	getEntry<T extends SettingsEntry = SettingsEntry>(id: string): T | undefined {
		return this.#entries.get(id) as T;
	}

	getEntryFromStorage(id: string): Promise<StoreSettingsEntry | undefined> {
		return this.#dependencies.storage.get<StoreSettingsEntry>(STORE, id);
	}

	getEntryValue<T extends SettingsEntryValue = unknown>(id: string): T {
		return this.#entries.get(id)?.value as T;
	}

	async addEntry<T extends SettingsEntry = SettingsEntry>(
		entry: T,
		options?: SettingsEntryAddOptions,
	): Promise<void> {
		const { emit = true, persist = true } = options ?? {};

		if (this.#entries.has(entry.id)) {
			throw new Error(`A entry with the id "${entry.id}" already exists. Please use a unique id for your entry.`);
		}

		const safeEntry = this.#getSafeEntry(entry);

		this.#entries.set(safeEntry.id, safeEntry);

		if (persist && safeEntry.persist) {
			await this.#dependencies.storage.set<StoreSettingsEntry>(STORE, safeEntry.id, {
				id: safeEntry.id,
				value: safeEntry.value,
				metadata: safeEntry.metadata ?? {},
			});
		}

		if (emit) {
			this.#dependencies.hooks.emit('settings:add', safeEntry);
		}

		return Promise.resolve();
	}

	async updateEntry<T extends SettingsEntry = SettingsEntry>(
		id: string,
		partialEntry: Partial<Omit<T, 'id'>>,
		options?: SettingsEntryUpdateOptions,
	): Promise<void> {
		const { emit = true, persist = true } = options ?? {};

		const entryToUpdate = this.#entries.get(id);
		if (!entryToUpdate) {
			return Promise.resolve();
		}

		const safeEntry = this.#getSafeEntry({ ...entryToUpdate, ...partialEntry });

		this.#entries.set(safeEntry.id, safeEntry);

		if (persist && safeEntry.persist) {
			await this.#dependencies.storage.set<StoreSettingsEntry>(STORE, safeEntry.id, {
				id: safeEntry.id,
				value: safeEntry.value,
				metadata: safeEntry.metadata ?? {},
			});
		}

		if (emit) {
			this.#dependencies.hooks.emit('settings:update', safeEntry);
		}

		return Promise.resolve();
	}

	async deleteEntry(
		predicate: (entry: SettingsEntry) => boolean,
		options?: SettingsEntryRemoveOptions,
	): Promise<void> {
		const { emit = true, persist = true } = options ?? {};

		const entriesToDelete = this.getEntries()
			.filter(predicate)
			.map((entry) => entry.id);

		for (const id of entriesToDelete) {
			this.#entries.delete(id);

			if (persist) {
				await this.#dependencies.storage.delete(STORE, id);
			}
		}

		if (emit) {
			this.#dependencies.hooks.emit('settings:remove', entriesToDelete);
		}

		return Promise.resolve();
	}

	async sync(options?: SettingsSyncOptions): Promise<void> {
		const { emit, omitIds = [] } = options ?? {};

		const storedEntries = await this.#dependencies.storage.getAll<StoreSettingsEntry>(STORE);
		for (const storedEntry of storedEntries) {
			if (omitIds.includes(storedEntry.id)) {
				continue;
			}

			const entry = this.#entries.get(storedEntry.id);
			if (!entry) {
				continue;
			}

			this.#entries.set(entry.id, { ...entry, value: storedEntry.value } as SettingsEntry);
		}

		if (emit) {
			this.#dependencies.hooks.emit('settings:sync');
		}

		return Promise.resolve();
	}

	#getSafeEntry = (entry: SettingsEntry): SettingsEntry => {
		const value = this.#getSafeValue(entry);
		const persist = entry.persist ?? true;
		return { ...entry, value, persist } as SettingsEntry;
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

export function createSettingsFactory(dependencies: ILibreReaderSettingsDependencies) {
	return () => {
		return new LibreReaderSettingsFactory(dependencies);
	};
}
