import { DEFAULT_WPC, DEFAULT_WPM, WPC_ID, WPM_ID } from './constants';
import { LibreReaderContext } from './context';
import { defineGenerateAdjacentChunksFunction } from './core/generate-adjacent-chunks';
import { defineGenerateChunksFunction } from './core/generate-chunks';
import { defineGoBackFunction } from './core/go-back';
import { defineGoNextFunction } from './core/go-next';
import { defineGoToEndFunction } from './core/go-to-end';
import { defineGoToStartFunction } from './core/go-to-start';
import { definePauseFunction } from './core/pause';
import { definePlayFunction } from './core/play';
import type { LibreReaderEnhancer, LibreReaderEnhancerAPI } from './enhancer';
import { LibreReaderEventManager } from './event';
import type { LibreReaderNode } from './node';
import type { LibreReaderParser } from './parser';
import { type LibreReaderPlugin, LibreReaderPluginManager } from './plugin';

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

export type LibreReaderEnhancedOptions = LibreReaderOptions & { enhanced?: LibreReaderEnhancer[] };

/**
 * Core class that handles nodes loading, plugin management, and provides access to the global reader context.
 */
export class LibreReader {
	api: LibreReaderEnhancerAPI = {};
	eventManager = new LibreReaderEventManager();
	pluginManager = new LibreReaderPluginManager(this);

	#context = new LibreReaderContext(this);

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
		const parameter = this.api.parameters?.getParameter(WPM_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPM;
	}

	/**
	 * Gets the current words per cycle (WPC) setting.
	 * This value is retrieved from the 'essentials' plugin, or the default value (`DEFAULT_WPC`) if not found.
	 * Can be overridden by other plugins.
	 */
	get wpc() {
		const parameter = this.api.parameters?.getParameter(WPC_ID)?.value;
		if (typeof parameter === 'number') {
			return parameter;
		}
		if (typeof parameter === 'object' && Array.isArray(parameter) && typeof parameter[0] === 'number') {
			return parameter[0];
		}

		return DEFAULT_WPC;
	}

	/** Gets the `LibreReaderNode` at the current checkpoint. */
	get currentNode() {
		return this.ctx.nodesList.get(this.ctx.state.checkpoint);
	}

	/** Gets the first `LibreReaderNode` in the document. */
	get firstNode() {
		return this.ctx.nodesList.get(0);
	}

	/** Gets the last `LibreReaderNode` in the document. */
	get lastNode() {
		return this.ctx.nodesList.get(this.ctx.nodesList.size - 1);
	}

	/**
	 * Gets the current value to display, consisting of the concatenated values of the next `wpc` nodes.
	 */
	get currentValue() {
		let value = '';
		for (let i = 0; i < this.wpc; i++) {
			const node = this.ctx.nodesList.get(this.ctx.state.checkpoint + i);
			if (node) {
				value += `${node.value} `;
			}
		}
		return value.trim();
	}

	play: ReturnType<typeof definePlayFunction>;
	pause: ReturnType<typeof definePauseFunction>;
	goToStart: ReturnType<typeof defineGoToStartFunction>;
	goToEnd: ReturnType<typeof defineGoToEndFunction>;
	goBack: ReturnType<typeof defineGoBackFunction>;
	goNext: ReturnType<typeof defineGoNextFunction>;
	generateChunks: ReturnType<typeof defineGenerateChunksFunction>;
	generateAdjacentChunks: ReturnType<typeof defineGenerateAdjacentChunksFunction>;

	constructor(options: LibreReaderEnhancedOptions) {
		if ('parser' in options) {
			this.#loadNodesLazily(options.parser);
		} else {
			this.#loadNodesEagerly(options.nodes);
		}

		this.#loadEnhancers(options.enhanced ?? []);
		this.#loadPlugins(options.plugins ?? []);

		this.play = definePlayFunction(this).bind(this);
		this.pause = definePauseFunction(this).bind(this);
		this.goToStart = defineGoToStartFunction(this).bind(this);
		this.goToEnd = defineGoToEndFunction(this).bind(this);
		this.goBack = defineGoBackFunction(this).bind(this);
		this.goNext = defineGoNextFunction(this).bind(this);
		this.generateChunks = defineGenerateChunksFunction(this).bind(this);
		this.generateAdjacentChunks = defineGenerateAdjacentChunksFunction(this).bind(this);
	}

	rebootParser(parser: LibreReaderParser) {
		this.ctx.reset();

		this.#loadNodesLazily(parser);
	}

	dispose() {
		this.ctx.reset();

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

			if (!this.ctx.state.hasLoadedFirstNodes && this.ctx.nodesList.size % this.wpc === 0) {
				this.ctx.update((state) => ({ ...state, hasLoadedFirstNodes: true }));
				this.eventManager.emit('loadFirstNodes');
			}
		}

		this.ctx.update((state) => ({ ...state, hasLoadedAllNodes: true }));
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

			if (!this.ctx.state.hasLoadedFirstNodes && this.ctx.nodesList.size % this.wpc === 0) {
				this.ctx.update((state) => ({ ...state, hasLoadedFirstNodes: true }));
				this.eventManager.emit('loadFirstNodes');
			}
		}

		this.ctx.update((state) => ({ ...state, hasLoadedAllNodes: true }));
		this.eventManager.emit('loadAllNodes');
	}

	/**
	 * Loads an array of enhancers with the factory function of each enhancer.
	 * @param enhancers Array of LibreReaderEnhancer instances to load.
	 */
	#loadEnhancers(enhancers: LibreReaderEnhancer[]) {
		for (const enhance of enhancers) {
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
}
