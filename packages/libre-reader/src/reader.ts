import { LibreReaderContext } from './context';
import { defineGoBackFunction } from './core/goBack';
import { defineGoNextFunction } from './core/goNext';
import { defineGoToEndFunction } from './core/goToEnd';
import { defineGoToStartFunction } from './core/goToStart';
import { definePauseFunction } from './core/pause';
import { definePlayFunction } from './core/play';
import type { LibreReaderEnhancer, LibreReaderEnhancerAPI } from './enhancer';
import type { LibreReaderNode } from './node';
import type { LibreReaderParser } from './parser';
import { type LibreReaderPlugin, LibreReaderPluginManager } from './plugin';

export type LibreReaderBaseOptions = {
	enhancers?: LibreReaderEnhancer[];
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
export class LibreReader {
	api: LibreReaderEnhancerAPI = {};

	#context = new LibreReaderContext();

	#pluginManager = new LibreReaderPluginManager(this);

	/**
	 * Public accessor for the LibreReaderContext.
	 * This allows controlled access to the reader's state, providers, plugins, and nodes.
	 */
	get ctx() {
		return this.#context;
	}

	play: ReturnType<typeof definePlayFunction>;
	pause: ReturnType<typeof definePauseFunction>;
	goToStart: ReturnType<typeof defineGoToStartFunction>;
	goToEnd: ReturnType<typeof defineGoToEndFunction>;
	goBack: ReturnType<typeof defineGoBackFunction>;
	goNext: ReturnType<typeof defineGoNextFunction>;

	constructor(options: LibreReaderOptions) {
		if ('parser' in options) {
			this.#loadNodesLazily(options.parser);
		} else {
			this.#loadNodesEagerly(options.nodes);
		}

		this.#loadEnhancers(options.enhancers ?? []);
		this.#loadPlugins(options.plugins ?? []);

		this.play = definePlayFunction(this).bind(this);
		this.pause = definePauseFunction(this).bind(this);
		this.goToStart = defineGoToStartFunction(this).bind(this);
		this.goToEnd = defineGoToEndFunction(this).bind(this);
		this.goBack = defineGoBackFunction(this).bind(this);
		this.goNext = defineGoNextFunction(this).bind(this);
	}

	dispose() {
		this.ctx.reset();

		this.#pluginManager.dispose();
	}

	/**
	 * Eagerly loads an array of nodes into the reader's context.
	 * Marks the first batch and completion flags as needed.
	 * @param nodes Array of LibreReaderNode objects to load.
	 */
	#loadNodesEagerly(nodes: LibreReaderNode[]) {
		for (const node of nodes ?? []) {
			this.ctx.state.nodesList.set(node.id, node);

			if (!this.ctx.state.hasLoadedFirstNodes && this.ctx.state.nodesList.size % this.#context.wpc === 0) {
				this.ctx.update((state) => ({ ...state, hasLoadedFirstNodes: true }));
			}
		}

		this.ctx.update((state) => ({ ...state, hasLoadedAllNodes: true }));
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
				this.ctx.state.nodesList.set(nodeId, {
					...node,
					id: nodeId,
					value: `${partialWord.slice(0, -1)}${node.value}`,
				});
				partialWord = '';
			} else {
				this.ctx.state.nodesList.set(nodeId, { ...node, id: nodeId });
			}

			nodeId++;

			if (!this.ctx.state.hasLoadedFirstNodes && this.ctx.state.nodesList.size % this.#context.wpc === 0) {
				this.ctx.update((state) => ({ ...state, hasLoadedFirstNodes: true }));
			}
		}

		this.ctx.update((state) => ({ ...state, hasLoadedAllNodes: true }));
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
			this.#pluginManager.load(plugin);
		}
	}
}
