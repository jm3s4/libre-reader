import { debounce } from 'perfect-debounce';
import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants.ts';
import { LibreReaderContext, type LibreReaderContextState } from './context.ts';
import { defineGoBackFunction } from './core/go-back.ts';
import { defineGoNextFunction } from './core/go-next.ts';
import { defineGoToEndFunction } from './core/go-to-end.ts';
import { defineGoToStartFunction } from './core/go-to-start.ts';
import { definePauseFunction } from './core/pause.ts';
import { definePlayFunction } from './core/play.ts';
import { LibreReaderEventManager } from './event.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderParser } from './parser.ts';
import { type LibreReaderPlugin, LibreReaderPluginManager } from './plugin.ts';
import type { LibreReaderProvider, LibreReaderProviderAPI } from './provider.ts';
import {
	DB_STORE_CONTEXT,
	DB_STORE_CONTEXT_KEY,
	DB_STORE_SETTINGS,
	DB_STORE_SETTINGS_KEY,
	LibreReaderStorageManager,
	type StoredSettingsField,
} from './storage.ts';
import { type LibreReaderTheme, LibreReaderThemeManager } from './theme.ts';

const DB_WRITE_DEBOUNCED_DELAY = 500;

export type LibreReaderBaseOptions = {
	withStorage?: boolean;
	plugins?: LibreReaderPlugin[];
	themes?: LibreReaderTheme[];
};

export type LibreReaderParserOptions = {
	parser: LibreReaderParser;
};

export type LibreReaderNodesOptions = {
	nodes: LibreReaderNode[];
};

/**
 * Configuration options for creating a LibreReader instance.
 *
 * Determines how nodes are loaded into the reader:
 *  - **Lazy Loading:** Use a `LibreReaderParser` to load nodes on-demand as they are being processed.
 *  - **Eager Loading:** Provide a pre-populated array of `LibreReaderNode` objects to load all nodes immediately.
 *
 * @remarks
 * - You must choose one of the two loading strategies but not both.
 * - Additional plugins can be provided to extend the reader's functionality.
 */
export type LibreReaderOptions = LibreReaderBaseOptions & (LibreReaderParserOptions | LibreReaderNodesOptions);

export type LibreReaderEnhancedOptions = LibreReaderOptions & { providers?: LibreReaderProvider[] };

/**
 * Core class that handles nodes loading, plugin management, and provides access to the global reader context.
 */
export class LibreReader {
	api: LibreReaderProviderAPI = {};
	storageManager: LibreReaderStorageManager | undefined;
	pluginManager = new LibreReaderPluginManager(this);
	themeManager = new LibreReaderThemeManager();
	eventManager = new LibreReaderEventManager();

	#context = new LibreReaderContext();

	/**
	 * Public accessor for the LibreReaderContext.
	 * This allows controlled access to the reader's state, providers, plugins, and nodes.
	 */
	get ctx() {
		return this.#context;
	}

	/**
	 * Gets the current words per minute (WPM) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPM`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpm() {
		const setting = this.api.settings?.getField(WPM_ID)?.value;
		if (typeof setting === 'number') {
			return setting;
		}
		if (typeof setting === 'object' && Array.isArray(setting) && typeof setting[0] === 'number') {
			return setting[0];
		}

		return DEFAULT_WPM;
	}

	/**
	 * Gets the current words per cycle (WPC) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPC`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpc() {
		const setting = this.api.settings?.getField(WPC_ID)?.value;
		if (typeof setting === 'number') {
			return setting;
		}
		if (typeof setting === 'object' && Array.isArray(setting) && typeof setting[0] === 'number') {
			return setting[0];
		}

		return DEFAULT_WPC;
	}

	play: ReturnType<typeof definePlayFunction>;
	pause: ReturnType<typeof definePauseFunction>;
	goToStart: ReturnType<typeof defineGoToStartFunction>;
	goToEnd: ReturnType<typeof defineGoToEndFunction>;
	goBack: ReturnType<typeof defineGoBackFunction>;
	goNext: ReturnType<typeof defineGoNextFunction>;

	constructor(options: LibreReaderEnhancedOptions) {
		if ('parser' in options) {
			this.#loadNodesLazily(options.parser);
		} else {
			this.#loadNodesEagerly(options.nodes);
		}

		this.#loadProviders(options.providers ?? []);
		this.#loadPlugins(options.plugins ?? []);
		this.#loadThemes(options.themes ?? []);

		if (options.withStorage) {
			this.storageManager = new LibreReaderStorageManager();

			this.#loadStoredContext();
			this.#loadStoredSettings();

			this.#setupPersistenceForContext();
			this.#setupPersistenceForSettings();
		}

		this.play = definePlayFunction(this).bind(this);
		this.pause = definePauseFunction(this).bind(this);
		this.goToStart = defineGoToStartFunction(this).bind(this);
		this.goToEnd = defineGoToEndFunction(this).bind(this);
		this.goBack = defineGoBackFunction(this).bind(this);
		this.goNext = defineGoNextFunction(this).bind(this);
	}

	/**
	 * Reinitializes the reader's parser with a new parser instance.
	 * This is useful if you want to load different nodes after nodes have already been loaded.
	 *
	 * @param parser The new parser instance to use.
	 */
	rebootParser(parser: LibreReaderParser) {
		this.ctx.reset();

		this.#loadNodesLazily(parser);
	}

	/**
	 * Disposes all the reader associated resources.
	 */
	dispose() {
		this.ctx.dispose();
		this.storageManager?.dispose();
		this.pluginManager.dispose();
	}

	/**
	 * Eagerly loads an array of nodes into the reader's context.
	 * Marks the first batch and completion flags as needed.
	 * @param nodes Array of LibreReaderNode objects to load.
	 */
	#loadNodesEagerly(nodes: LibreReaderNode[]) {
		for (const node of nodes ?? []) {
			this.ctx.nodesList.set(node.id, node);

			if (!this.ctx.snapshot.hasLoadedFirstNodes && this.ctx.nodesList.size % this.wpc === 0) {
				this.ctx.update(() => ({ hasLoadedFirstNodes: true }));
				this.eventManager.emit('loadFirstNodes');
			}
		}

		this.ctx.update(() => ({ hasLoadedAllNodes: true }));
		this.eventManager.emit('loadAllNodes');
	}

	/**
	 * Lazily loads nodes from a text stream using the provided parser.
	 * Handles hyphenated words and marks the first batch and completion flags as needed.
	 * @param parser The LibreReaderParser instance to use for node extraction (e.g. @libre-reader/parser-txt or @libre-reader/parser-pdf).
	 * @throws Error if no parser is provided.
	 */
	async #loadNodesLazily(parser: LibreReaderParser) {
		if (!parser) {
			throw new Error(
				'No parser provided. LibreReader requires a parser to process text nodes. Ensure you pass one of the supported parsers.',
			);
		}

		let nodeId = 0;
		let partialWord = '';

		for await (const node of parser.getNode()) {
			if (node.value.endsWith('-')) {
				partialWord = node.value;
				continue;
			}

			if (partialWord.trim()) {
				this.ctx.nodesList.set(nodeId, {
					...node,
					id: nodeId,
					value: `${partialWord.slice(0, -1)}${node.value}`,
				});
				partialWord = '';
			} else {
				this.ctx.nodesList.set(nodeId, { ...node, id: nodeId });
			}

			nodeId++;

			if (!this.ctx.snapshot.hasLoadedFirstNodes && this.ctx.nodesList.size % this.wpc === 0) {
				this.ctx.update(() => ({ hasLoadedFirstNodes: true }));
				this.eventManager.emit('loadFirstNodes');
			}
		}

		this.ctx.update(() => ({ hasLoadedAllNodes: true }));
		this.eventManager.emit('loadAllNodes');
	}

	/**
	 * Loads an array of providers with the factory function of each provider.
	 * @param providers Array of LibreReaderProvider instances to load.
	 */
	#loadProviders(providers: LibreReaderProvider[]) {
		for (const enhance of providers) {
			enhance(this);
		}
	}

	/**
	 * Loads an array of plugins with the LibreReaderPluginManager.
	 * @param plugins Array of LibreReaderPlugin instances to load.
	 */
	#loadPlugins(plugins: LibreReaderPlugin[]) {
		for (const plugin of plugins) {
			this.pluginManager.load(plugin);
		}
	}

	/**
	 * Loads an array of themes with the LibreReaderThemeManager.
	 * @param themes Array of LibreReaderTheme instances to load.
	 */
	#loadThemes(themes: LibreReaderTheme[]) {
		for (const theme of themes) {
			this.themeManager.load(theme);
		}
	}

	/**
	 * Loads the previously stored application context from the storage manager.
	 * If no stored context is found, the current context remains unchanged.
	 *
	 * @throws {Error} If an error occurs during loading from storage.
	 */
	async #loadStoredContext() {
		try {
			const storedContext = await this.storageManager?.get<LibreReaderContextState>({
				store: DB_STORE_CONTEXT,
				key: DB_STORE_CONTEXT_KEY,
			});

			if (storedContext) {
				this.ctx.set({
					...storedContext,
					// Since the nodes are not peristed in the database, it's not
					// safe to assume their load state.
					hasLoadedFirstNodes: this.#context.snapshot.hasLoadedFirstNodes,
					hasLoadedAllNodes: this.#context.snapshot.hasLoadedAllNodes,
				});
			}
		} catch (error) {
			throw new Error('Failed to load context from storage:', { cause: error });
		}
	}

	/**
	 * Sets up a mechanism to persistently store the application context whenever it changes.
	 *
	 * @remark Changes are debounced to prevent excessive writes to the database.
	 *
	 * @throws {Error} If an error occurs during setting the context in storage.
	 */
	#setupPersistenceForContext() {
		const debouncedSet = debounce(async (state: LibreReaderContextState) => {
			try {
				await this.storageManager?.put<LibreReaderContextState>({
					store: DB_STORE_CONTEXT,
					key: DB_STORE_CONTEXT_KEY,
					value: state,
				});
			} catch (error) {
				throw new Error('Failed to set context:', { cause: error });
			}
		}, DB_WRITE_DEBOUNCED_DELAY);

		this.ctx.subscribe(debouncedSet);
	}

	/**
	 * Loads stored user settings from the storage manager and applies them to the current settings.
	 *
	 * @throws {Error} If an error occurs during loading from storage.
	 */
	async #loadStoredSettings() {
		try {
			const storedSettingsFields = await this.storageManager?.get<StoredSettingsField[]>({
				store: DB_STORE_SETTINGS,
				key: DB_STORE_SETTINGS_KEY,
			});

			if (storedSettingsFields?.length) {
				for (const { id, value } of storedSettingsFields) {
					const field = this.api.settings?.getField(id);
					if (!field) {
						continue;
					}

					this.api.settings?.updateField(id, { value });
				}
			}
		} catch (error) {
			throw new Error('Failed to load settings from storage:', { cause: error });
		}
	}

	/**
	 * Sets up persistent storage for user settings. Settings are saved whenever relevant events occur.
	 *
	 * @remark Changes are debounced to prevent excessive writes to the database.
	 *
	 * @throws {Error} If an error occurs during setting the settings in storage.
	 */
	#setupPersistenceForSettings() {
		const debouncedSet = debounce(async (fields: StoredSettingsField[]) => {
			try {
				await this.storageManager?.put<StoredSettingsField[]>({
					store: DB_STORE_SETTINGS,
					key: DB_STORE_SETTINGS_KEY,
					value: fields,
				});
			} catch (error) {
				throw new Error('Failed to set settings:', { cause: error });
			}
		}, DB_WRITE_DEBOUNCED_DELAY);

		const updateFields = () => {
			const fieldsToStore: StoredSettingsField[] = (this.api.settings?.getFields() ?? []).map((field) => ({
				id: field.id,
				value: field.value,
			}));

			debouncedSet(fieldsToStore);
		};

		this.eventManager.on('provider:settings:add', updateFields);
		this.eventManager.on('provider:settings:update', updateFields);
		this.eventManager.on('provider:settings:move', updateFields);
		this.eventManager.on('provider:settings:remove', updateFields);
		this.eventManager.on('provider:settings:clear', updateFields);
	}
}
