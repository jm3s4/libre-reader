import { type ILibreReaderContext, type LibreReaderContextOptions, createContextFactory } from './context.ts';
import { type ILibreReaderControls, createControlsFactory } from './controls.ts';
import { type ILibreReaderHooks, createHooksFactory } from './hooks.ts';
import { type ILibreReaderKeyBindings, createKeyBindingsFactory } from './keybindings.ts';
import { type ILibreReaderDisplayMutations, createDisplayMutationsFactory } from './mutations-display.ts';
import { type ILibreReaderTimerMutations, createTimerMutationsFactory } from './mutations-timer.ts';
import { type ILibreReaderNavigation, createNavigationFactory } from './navigation.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderParser } from './parser.ts';
import { type ILibreReaderPlugin, type LibreReaderPlugin, createPluginsFactory } from './plugins.ts';
import { type ILibreReaderSettings, createSettingsFactory } from './settings.ts';
import { type ILibreReaderStorage, type LibreReaderStorageOptions, createStorageFactory } from './storage.ts';

export interface ILibreReader extends ILibreReaderNavigation {
	storage: ILibreReaderStorage;
	hooks: ILibreReaderHooks;
	settings: ILibreReaderSettings;
	context: ILibreReaderContext;
	timerMutations: ILibreReaderTimerMutations;
	displayMutations: ILibreReaderDisplayMutations;
	controls: ILibreReaderControls;
	keyBindings: ILibreReaderKeyBindings;
	plugins: ILibreReaderPlugin;
	rebootParser(parser: LibreReaderParser): void;
	dispose(): void;
}

export type LibreReaderBaseOptions = {
	storage?: LibreReaderStorageOptions;
	context?: LibreReaderContextOptions;
	plugins?: LibreReaderPlugin[];
};

export type LibreReaderParserOptions = {
	parser: LibreReaderParser;
};

export type LibreReaderNodesOptions = {
	nodes: LibreReaderNode[];
};

export type LibreReaderOptions = LibreReaderBaseOptions & (LibreReaderParserOptions | LibreReaderNodesOptions);

function createReaderFactory() {
	return async (options: LibreReaderOptions): Promise<ILibreReader> => {
		const storage = await createStorageFactory()(options.storage);
		const hooks = createHooksFactory()();
		const settings = createSettingsFactory({ storage, hooks })();
		const context = createContextFactory({ storage, settings })(options.context);
		const timerMutations = createTimerMutationsFactory()();
		const displayMutations = createDisplayMutationsFactory()();
		const navigation = createNavigationFactory({ hooks, settings, context, timerMutations })();
		const keyBindings = createKeyBindingsFactory({ hooks, context, navigation })();
		const controls = createControlsFactory({ hooks })();
		const plugins = createPluginsFactory({
			storage,
			hooks,
			settings,
			context,
			timerMutations,
			displayMutations,
			keyBindings,
			controls,
			...navigation,
		})();

		const _loadNodesEagerly = (nodes: LibreReaderNode[]) => {
			for (const node of nodes ?? []) {
				context.nodesList.set(node.id, node);

				if (!context.state.hasLoadedFirstNodes && context.nodesList.size % context.wordsPerCycle === 0) {
					context.update(() => ({ hasLoadedFirstNodes: true }));
					hooks.emit('loadFirstNodes');
				}
			}

			context.update(() => ({ hasLoadedAllNodes: true }));
			hooks.emit('loadAllNodes');
		};

		const _loadNodesLazily = async (parser: LibreReaderParser) => {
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
					context.nodesList.set(nodeId, {
						...node,
						id: nodeId,
						value: `${partialWord.slice(0, -1)}${node.value}`,
					});
					partialWord = '';
				} else {
					context.nodesList.set(nodeId, { ...node, id: nodeId });
				}

				nodeId++;

				if (!context.state.hasLoadedFirstNodes && context.nodesList.size % context.wordsPerCycle === 0) {
					context.update(() => ({ hasLoadedFirstNodes: true }));
					hooks.emit('loadFirstNodes');
				}
			}

			context.update(() => ({ hasLoadedAllNodes: true }));
			hooks.emit('loadAllNodes');
		};

		const _installPlugins = async (registeredPlugins: LibreReaderPlugin[]) => {
			for (const plugin of registeredPlugins ?? []) {
				await plugins.install(plugin);
			}
		};

		if ('parser' in options) {
			_loadNodesLazily(options.parser);
		} else if ('nodes' in options) {
			_loadNodesEagerly(options.nodes);
		}

		await _installPlugins(options.plugins ?? []);

		return {
			storage,
			hooks,
			settings,
			context,
			timerMutations,
			displayMutations,
			keyBindings,
			controls,
			plugins,
			...navigation,

			rebootParser(parser: LibreReaderParser) {
				context.reset();
				_loadNodesLazily(parser);
			},

			dispose() {
				storage.dispose();
				hooks.dispose();
				context.dispose();
				plugins.dispose();
			},
		};
	};
}

export const createReader = createReaderFactory();

export type LibreReader = Awaited<ReturnType<typeof createReader>>;
