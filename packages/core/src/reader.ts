import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants.ts';
import { LibreReaderContextManager } from './context.ts';
import { defineGoBackwardFunction } from './core/go-back.ts';
import { defineGoForwardFunction } from './core/go-forward.ts';
import { defineGoToEndFunction } from './core/go-to-end.ts';
import { defineGoToStartFunction } from './core/go-to-start.ts';
import { definePauseFunction } from './core/pause.ts';
import { definePlayFunction } from './core/play.ts';
import { LibreReaderEvents } from './events.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderParser } from './parser.ts';
import { type LibreReaderPlugin, LibreReaderPluginManager } from './plugin.ts';
import { ControlsProvider } from './providers/controls.ts';
import { DisplayMutationsProvider } from './providers/display-mutations.ts';
import { KeyBindingsProvider } from './providers/keybindings.ts';
import { TimerMutationsProvider } from './providers/timer-mutations.ts';
import { LibreReaderSettingsManager } from './settings.ts';
import { LibreReaderStorageManager } from './storage.ts';

export type LibreReaderBaseOptions = {
	plugins?: LibreReaderPlugin[];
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

/**
 * Core class that handles nodes loading, plugin management, and provides access to the global reader context.
 */
export class LibreReader extends LibreReaderEvents {
	api = {
		controls: new ControlsProvider(this),
		keyBindings: new KeyBindingsProvider(this),
		displayMutations: new DisplayMutationsProvider(),
		timerMutations: new TimerMutationsProvider(),
	} as const;

	#options: LibreReaderOptions;

	#storage: LibreReaderStorageManager;
	#settings: LibreReaderSettingsManager;
	#context: LibreReaderContextManager;
	#plugins: LibreReaderPluginManager;

	get settings() {
		return this.#settings;
	}

	get context() {
		return this.#context;
	}

	get plugins() {
		return this.#plugins;
	}

	get storage() {
		return this.#storage;
	}

	/**
	 * Gets the current words per minute (WPM) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPM`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpm() {
		const setting = this.#settings.getEntry(WPM_ID)?.value;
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
		const setting = this.#settings.getEntry(WPC_ID)?.value;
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
	goForward: ReturnType<typeof defineGoForwardFunction>;
	goBackward: ReturnType<typeof defineGoBackwardFunction>;

	constructor(options: LibreReaderOptions) {
		super();

		this.#options = options;

		this.#storage = new LibreReaderStorageManager();
		this.#settings = new LibreReaderSettingsManager(this, this.#storage);
		this.#context = new LibreReaderContextManager(this, this.#storage);
		this.#plugins = new LibreReaderPluginManager(this);

		this.play = definePlayFunction(this).bind(this);
		this.pause = definePauseFunction(this).bind(this);
		this.goToStart = defineGoToStartFunction(this).bind(this);
		this.goToEnd = defineGoToEndFunction(this).bind(this);
		this.goForward = defineGoForwardFunction(this).bind(this);
		this.goBackward = defineGoBackwardFunction(this).bind(this);
	}

	async init() {
		if ('parser' in this.#options) {
			this.#loadNodesLazily(this.#options.parser);
		} else {
			this.#loadNodesEagerly(this.#options.nodes);
		}

		await this.#loadPlugins(this.#options.plugins ?? []);
	}

	/**
	 * Reinitializes the reader's parser with a new parser instance.
	 * This is useful if you want to load different nodes after nodes have already been loaded.
	 *
	 * @param parser The new parser instance to use.
	 */
	rebootParser(parser: LibreReaderParser) {
		this.#context.reset();

		this.#loadNodesLazily(parser);
	}

	/**
	 * Disposes all the reader associated resources.
	 */
	dispose() {
		super.dispose();

		this.#context.dispose();
		this.#storage?.dispose();
		this.#plugins.dispose();
	}

	/**
	 * Eagerly loads an array of nodes into the reader's context.
	 * Marks the first batch and completion flags as needed.
	 * @param nodes Array of LibreReaderNode objects to load.
	 */
	#loadNodesEagerly(nodes: LibreReaderNode[]) {
		for (const node of nodes ?? []) {
			this.#context.nodesList.set(node.id, node);

			if (!this.#context.snapshot.hasLoadedFirstNodes && this.#context.nodesList.size % this.wpc === 0) {
				this.#context.update(() => ({ hasLoadedFirstNodes: true }));
				this.emit('loadFirstNodes');
			}
		}

		this.#context.update(() => ({ hasLoadedAllNodes: true }));
		this.emit('loadAllNodes');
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
				this.#context.nodesList.set(nodeId, {
					...node,
					id: nodeId,
					value: `${partialWord.slice(0, -1)}${node.value}`,
				});
				partialWord = '';
			} else {
				this.#context.nodesList.set(nodeId, { ...node, id: nodeId });
			}

			nodeId++;

			if (!this.#context.snapshot.hasLoadedFirstNodes && this.#context.nodesList.size % this.wpc === 0) {
				this.#context.update(() => ({ hasLoadedFirstNodes: true }));
				this.emit('loadFirstNodes');
			}
		}

		this.#context.update(() => ({ hasLoadedAllNodes: true }));
		this.emit('loadAllNodes');
	}

	/**
	 * Loads an array of plugins with the LibreReaderPluginManager.
	 * @param plugins Array of LibreReaderPlugin instances to load.
	 */
	async #loadPlugins(plugins: LibreReaderPlugin[]) {
		for (const plugin of plugins) {
			await this.#plugins.load(plugin);
		}
	}
}

export async function createReader(options: LibreReaderOptions) {
	const reader = new LibreReader(options);
	await reader.init();
	return reader;
}
