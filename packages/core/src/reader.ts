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
	loadParser(parser: LibreReaderParser): void;
	loadNodes(nodes: LibreReaderNode[]): void;
	dispose(): void;
}

type LibreReaderInjectOptions = { navigation?: ILibreReaderNavigation } & Partial<
	Pick<
		ILibreReader,
		| 'storage'
		| 'hooks'
		| 'settings'
		| 'context'
		| 'timerMutations'
		| 'displayMutations'
		| 'controls'
		| 'keyBindings'
		| 'plugins'
	>
>;

export type LibreReaderBaseOptions = {
	storage?: LibreReaderStorageOptions;
	context?: LibreReaderContextOptions;
	plugins?: LibreReaderPlugin[];
	inject?: LibreReaderInjectOptions;
};

export type LibreReaderParserOptions = {
	parser?: LibreReaderParser;
};

export type LibreReaderNodesOptions = {
	nodes?: LibreReaderNode[];
};

export type LibreReaderOptions = LibreReaderBaseOptions & (LibreReaderParserOptions | LibreReaderNodesOptions);

function createReaderFactory() {
	return async (options: LibreReaderOptions): Promise<ILibreReader> => {
		const storage = options.inject?.storage ?? (await createStorageFactory()(options.storage));
		const hooks = options.inject?.hooks ?? createHooksFactory()();
		const settings = options.inject?.settings ?? createSettingsFactory({ storage, hooks })();
		const context = options.inject?.context ?? createContextFactory({ storage, settings })(options.context);
		const timerMutations = options.inject?.timerMutations ?? createTimerMutationsFactory()();
		const displayMutations = options.inject?.displayMutations ?? createDisplayMutationsFactory()();
		const navigation =
			options.inject?.navigation ?? createNavigationFactory({ hooks, settings, context, timerMutations })();
		const keyBindings = options.inject?.keyBindings ?? createKeyBindingsFactory({ hooks, context, navigation })();
		const controls = options.inject?.controls ?? createControlsFactory({ hooks })();

		const loadParser = (parser: LibreReaderParser): void => {
			context.reset();
			_loadNodesLazily(parser);
		};

		const loadNodes = (nodes: LibreReaderNode[]): void => {
			context.reset();
			_loadNodesEagerly(nodes);
		};

		const dispose = (): void => {
			storage.dispose();
			hooks.dispose();
			context.dispose();
			plugins.dispose();
		};

		const plugins =
			options.inject?.plugins ??
			createPluginsFactory({
				storage,
				hooks,
				settings,
				context,
				timerMutations,
				displayMutations,
				keyBindings,
				controls,
				...navigation,
				loadNodes,
				loadParser,
				dispose,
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

		if ('parser' in options && options.parser) {
			_loadNodesLazily(options.parser);
		} else if ('nodes' in options && options.nodes) {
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
			loadParser,
			loadNodes,
			dispose,
		};
	};
}

export const createReader = createReaderFactory();

export type LibreReader = Awaited<ReturnType<typeof createReader>>;
