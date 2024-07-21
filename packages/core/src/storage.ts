export type LibreReaderStorageOptions = {
	dbName?: string;
	dbVersion?: number;
	idbFactory?: IDBFactory;
};

const DEFAULT_DB_STORES = ['context', 'settings'];

const defaultStorageOptions = (): LibreReaderStorageOptions => ({
	dbName: 'libreReader',
	dbVersion: 1,
});

export type LibreReaderStorageDisposeOptions = {
	clearStores?: boolean;
};

export interface ILibreReaderStorage {
	db: IDBDatabase | null;
	getAll<T>(store: string): Promise<T[]>;
	get<T>(store: string, key: string): Promise<T | undefined>;
	set<T>(store: string, key: string, value: T): Promise<void>;
	delete(store: string, key: string): Promise<void>;
	clear(store: string): Promise<void>;
	dispose(options?: LibreReaderStorageDisposeOptions): Promise<void>;
}

export class LibreReaderStorage implements ILibreReaderStorage {
	#options: LibreReaderStorageOptions;
	#idb: IDBFactory;
	#db: IDBDatabase | null = null;

	get db() {
		return this.#db;
	}

	constructor(options?: LibreReaderStorageOptions) {
		this.#idb = options?.idbFactory || (typeof window !== 'undefined' ? window.indexedDB : global.indexedDB);
		this.#options = { ...defaultStorageOptions(), ...options };

		this.#initDatabase().catch(console.error);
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

	async dispose(options?: LibreReaderStorageDisposeOptions) {
		if (options?.clearStores) {
			for (const store of this.#db?.objectStoreNames || []) {
				await this.clear(store);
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
				const db = request.result;
				if (db.version !== this.#options.dbVersion) {
					db.close();
					this.#initDatabase().then(resolve).catch(reject);
				} else {
					resolve(db);
				}
			};

			request.onupgradeneeded = (event) => {
				const db = request.result;
				const oldVersion = event.oldVersion;

				if (oldVersion < 1) {
					for (const store of DEFAULT_DB_STORES) {
						if (!db.objectStoreNames.contains(store)) {
							db.createObjectStore(store);
						}
					}
				}

				resolve(db);
			};
		});
	}

	async #ensureDatabaseReady(): Promise<void> {
		if (!this.#db) {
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
			if (!this.#db) {
				throw new Error('There was an error during the database initialization.');
			}

			const tx = this.#db.transaction([store], mode);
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
