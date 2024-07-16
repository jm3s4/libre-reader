export interface ILibreReaderStorage {
	db: IDBDatabase | null;
	getAll<T>(store: string): Promise<T[]>;
	get<T>(store: string, key: string): Promise<T | undefined>;
	set<T>(store: string, key: string, value: T): Promise<void>;
	delete(store: string, key: string): Promise<void>;
	clear(store: string): Promise<void>;
	dispose(options?: DisposeOptions): void;
}

export type LibreReaderStorageOptions = {
	dbName?: string;
	dbVersion?: number;
	dbStores?: string[];
};

const DEFAULT_DB_STORES = ['context', 'settings'];

const defaultStorageOptions = (): LibreReaderStorageOptions => ({
	dbName: 'libreReader',
	dbVersion: 1,
	dbStores: DEFAULT_DB_STORES,
});

type DisposeOptions = {
	clearStores?: boolean;
};

class LibreReaderStorageFactory implements ILibreReaderStorage {
	#options: LibreReaderStorageOptions;
	#idb: IDBFactory;
	#db: IDBDatabase | null = null;

	get db() {
		return this.#db;
	}

	constructor(idbFactory: IDBFactory, options?: LibreReaderStorageOptions) {
		this.#idb = idbFactory || (typeof window !== 'undefined' ? window.indexedDB : global.indexedDB);
		this.#options = { ...defaultStorageOptions(), ...options };
	}

	async init() {
		this.#db = await this.#initDatabase();
	}

	getAll<T>(store: string) {
		return this.#performOperation<T[], undefined>({ store, mode: 'readonly', operation: 'getAll' });
	}

	get<T>(store: string, key: string) {
		return this.#performOperation<T, undefined>({ store, key, mode: 'readonly', operation: 'get' });
	}

	set<T>(store: string, key: string, value: T) {
		return this.#performOperation<void, T>({ store, key, value, mode: 'readwrite', operation: 'set' });
	}

	delete(store: string, key: string) {
		return this.#performOperation<void, undefined>({ store, key, mode: 'readwrite', operation: 'delete' });
	}

	clear(store: string) {
		return this.#performOperation<void, undefined>({ store, mode: 'readwrite', operation: 'clear' });
	}

	dispose(options?: DisposeOptions) {
		if (options?.clearStores) {
			for (const store of this.#db?.objectStoreNames || []) {
				this.clear(store);
			}
		}

		this.#db?.close();
	}

	async #initDatabase(): Promise<IDBDatabase> {
		return new Promise((resolve, reject) => {
			const request = this.#idb.open(this.#options.dbName as string, this.#options.dbVersion);

			request.onerror = () => {
				reject(request.error);
			};

			request.onsuccess = () => {
				resolve(request.result);
			};

			request.onupgradeneeded = () => {
				const dbResult = request.result;

				const stores = [...DEFAULT_DB_STORES, ...(this.#options.dbStores ?? [])];

				for (const store of stores) {
					if (!dbResult.objectStoreNames.contains(store)) {
						dbResult.createObjectStore(store);
					}
				}

				resolve(dbResult);
			};
		});
	}

	async #ensureDatabaseReady(): Promise<void> {
		if (this.#db) {
			this.#db = await this.#initDatabase();
		}
	}

	async #performOperation<ReturnType, ValueType>({
		store,
		key,
		value,
		mode,
		operation,
	}: {
		store: string;
		key?: string;
		value?: ValueType;
		mode: IDBTransactionMode;
		operation: 'getAll' | 'get' | 'set' | 'delete' | 'clear';
	}): Promise<ReturnType> {
		await this.#ensureDatabaseReady();

		return new Promise((resolve, reject) => {
			// biome-ignore lint/style/noNonNullAssertion: <explanation>
			const tx = this.#db!.transaction([store], mode);
			const objectStore = tx.objectStore(store);
			let request: IDBRequest;

			switch (operation) {
				case 'getAll':
					request = objectStore.getAll();
					break;
				case 'get':
					request = objectStore.get(key as string);
					break;
				case 'set':
					request = objectStore.put(value, key);
					break;
				case 'delete':
					request = objectStore.delete(key as string);
					break;
				case 'clear':
					request = objectStore.clear();
					break;
				default:
					throw new Error(`Unsupported operation: ${operation}`);
			}

			request.onerror = () => reject(request.error);
			request.onsuccess = () => resolve(['getAll', 'get'].includes(operation) ? request.result : undefined);
		});
	}
}

export function createStorageFactory(idbFactory?: IDBFactory) {
	const indexedDB = idbFactory || (typeof window !== 'undefined' ? window.indexedDB : global.indexedDB);

	return async (options?: LibreReaderStorageOptions) => {
		const factory = new LibreReaderStorageFactory(indexedDB, options);
		await factory.init();
		return factory;
	};
}
