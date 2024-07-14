import type { LibreReaderContextState } from './context.ts';
import type { SettingsEntry } from './settings.ts';

export const DB_NAME = 'libreReader';
export const DB_VERSION = 1;

export const DB_STORE_CONTEXT = 'context';
export const DB_STORE_CONTEXT_CHECKPOINT_KEY = 'checkpoint';

export const DB_STORE_SETTINGS = 'settings';

type StoreOptions = {
	store: string;
	key: string;
};

type StoreGetAllOptions = Omit<StoreOptions, 'key'>;

type StoreGetOptions = StoreOptions;

type StorePutOptions<T> = StoreOptions & { value: T };

type StoreDeleteOptions = StoreOptions;

type StoreClearOptions = Omit<StoreOptions, 'key'>;

export type StoreContextCheckpoint = LibreReaderContextState['checkpoint'];

export type StoreSettingsEntry<ValueType = unknown> = Required<
	Pick<SettingsEntry, 'id' | 'metadata'> & { value: ValueType }
>;

/**
 * Manages storage of LibreReader's application state (context and settings) using IndexedDB.
 */
export class LibreReaderStorageManager {
	#db: IDBDatabase | null = null;
	#indexedDB: IDBFactory;

	/**
	 * Initializes the storage manager using the specified IndexedDB factory.
	 *
	 * @param indexedDB The IndexedDB factory to use for storage.
	 */
	constructor(indexedDB?: IDBFactory) {
		this.#indexedDB = indexedDB || (typeof window !== 'undefined' ? window.indexedDB : global.indexedDB);
		this.#initDatabase();
	}

	/**
	 * Retrieves all values from the specified store.
	 *
	 * @param options.store {@link StoreGetAllOptions.store}
	 *
	 * @returns A promise that resolves with the retrieved values or an empty array if none found.
	 */
	getAll<T>({ store }: StoreGetAllOptions): Promise<T[]> {
		return this.#performOperation<T[], undefined>({
			store,
			mode: 'readonly',
			operation: 'getAll',
		});
	}

	/**
	 * Retrieves a value from the specified store by key.
	 *
	 * @param options.store {@link StoreGetOptions.store}
	 * @param options.key {@link StoreGetOptions.key}
	 *
	 * @returns A promise that resolves with the retrieved value or undefined if not found.
	 */
	get<T>({ store, key }: StoreGetOptions): Promise<T | undefined> {
		return this.#performOperation<T, undefined>({
			store,
			key,
			mode: 'readonly',
			operation: 'get',
		});
	}

	/**
	 * Stores a value in the specified store by key.
	 *
	 * @param options.store {@link StorePutOptions.store}
	 * @param options.key {@link StorePutOptions.key}
	 * @param options.value {@link StorePutOptions.value}
	 *
	 * @returns A promise that resolves with the retrieved value or undefined if not found.
	 */
	put<T>({ store, key, value }: StorePutOptions<T>): Promise<void> {
		return this.#performOperation<void, T>({
			store,
			key,
			value,
			mode: 'readwrite',
			operation: 'put',
		});
	}

	/**
	 * Deletes a value from the specified store by key.
	 *
	 * @param options.store {@link StoreDeleteOptions.store}
	 * @param options.key {@link StoreDeleteOptions.key}
	 *
	 * @returns A promise that resolves when the value is successfully deleted.
	 */
	delete({ store, key }: StoreDeleteOptions): Promise<void> {
		return this.#performOperation<void, undefined>({
			store,
			key,
			mode: 'readwrite',
			operation: 'delete',
		});
	}

	/**
	 * Clears all values from the specified store.
	 *
	 * @param options.store {@link StoreDeleteOptions.store}
	 *
	 * @returns A promise that resolves when the store is successfully cleared.
	 */
	clear({ store }: StoreClearOptions): Promise<void> {
		return this.#performOperation<void, undefined>({
			store,
			mode: 'readwrite',
			operation: 'clear',
		});
	}

	/**
	 * Disposes of the storage manager, closing the IndexedDB connection.
	 */
	dispose() {
		this.#db?.close();
	}

	/**
	 * Initializes the IndexedDB database connection.
	 * - Opens a connection to the database using the provided `DB_NAME` and `DB_VERSION`.
	 * - If the database doesn't exist or needs an upgrade, it creates object stores for context and settings.
	 *
	 * @returns {Promise<void>} A promise that resolves when the database is initialized.
	 *
	 * @throws {DOMException} If an error occurs during the opening or upgrading of the database.
	 */
	async #initDatabase(): Promise<void> {
		return new Promise((resolve, reject) => {
			const request = this.#indexedDB.open(DB_NAME, DB_VERSION);

			request.onerror = () => {
				reject(request.error);
			};

			request.onsuccess = () => {
				this.#db = request.result;
				resolve();
			};

			request.onupgradeneeded = () => {
				const db = request.result;

				if (!db.objectStoreNames.contains(DB_STORE_CONTEXT)) {
					db.createObjectStore(DB_STORE_CONTEXT);
				}

				if (!db.objectStoreNames.contains(DB_STORE_SETTINGS)) {
					db.createObjectStore(DB_STORE_SETTINGS);
				}
			};
		});
	}

	/**
	 * Ensures that the database is ready for use.
	 * - If the database connection (`#db`) is not established, it calls `#initDatabase` to initialize it.
	 *
	 * @returns A promise that resolves when the database is ready.
	 */
	async #ensureDatabaseReady(): Promise<void> {
		if (!this.#db) {
			await this.#initDatabase();
		}
	}

	/**
	 * Performs a generic operation on the IndexedDB object store.
	 *
	 * @template ReturnType The expected return type of the operation (if applicable).
	 * @template ValueType The type of the value to store when using the 'put' operation.
	 *
	 * @param options The options for the database operation.
	 * @param options.store {@link StoreOptions.store}
	 * @param options.key (Optional) {@link StoreOptions.key}
	 * @param options.value (Optional) {@link StorePutOptions.value}
	 * @param options.mode The transaction mode (e.g., 'readonly', 'readwrite').
	 * @param options.operation The type of operation to perform ('get', 'put', 'delete', or 'clear').
	 *
	 * @returns A Promise that resolves with the result of the operation or `undefined` for non-'get' operations.
	 *          If the operation is 'get', the resolved value will be of type `ReturnType`.
	 *
	 * @throws {Error} If an unsupported operation is specified or if an error occurs during the IndexedDB operation.
	 */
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
		operation: 'getAll' | 'get' | 'put' | 'delete' | 'clear';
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
				case 'put':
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
