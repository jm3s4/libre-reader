import { setContext } from './context-manager.ts';
import { type ILibreReaderContext, LibreReaderContext, type LibreReaderContextOptions } from './context.ts';
import { type ILibreReaderEvents, LibreReaderEvents } from './events.ts';
import { goBackwardFactory } from './navigation/go-backward.ts';
import { goForwardFactory } from './navigation/go-forward.ts';
import { goToEndFactory } from './navigation/go-to-end.ts';
import { goToStartFactory } from './navigation/go-to-start.ts';
import { pauseFactory } from './navigation/pause.ts';
import { playFactory } from './navigation/play.ts';
import { togglePlayFactory } from './navigation/toggle-play.ts';
import { type LibreReaderNode, LibreReaderNodesLoader } from './node.ts';
import { type LibreReaderParser, LibreReaderParserLoader } from './parser.ts';
import { setupPersistenceForContextState, setupPersistenceForSettings } from './persist.ts';
import { LibreReaderControlsProvider } from './providers/controls.ts';
import { LibreReaderKeyBindingsProvider } from './providers/keybindings.ts';
import { LibreReaderDisplayMutationsProvider } from './providers/mutations-display.ts';
import { LibreReaderTimerMutationsProvider } from './providers/mutations-timer.ts';
import { LibreReaderPluginsProvider, type Plugin } from './providers/plugins.ts';
import { type ILibreReaderSettings, LibreReaderSettings } from './settings.ts';
import {
	type ILibreReaderStorage,
	LibreReaderStorage,
	type LibreReaderStorageDisposeOptions,
	type LibreReaderStorageOptions,
} from './storage.ts';

export interface ILibreReaderDependencies {
	events: ILibreReaderEvents;
	storage: ILibreReaderStorage;
	settings: ILibreReaderSettings;
	context: ILibreReaderContext;
}

export type LibreReaderProviders = {
	timerMutations: LibreReaderTimerMutationsProvider;
	displayMutations: LibreReaderDisplayMutationsProvider;
	controls: LibreReaderControlsProvider;
	keyBindings: LibreReaderKeyBindingsProvider;
	plugins: LibreReaderPluginsProvider;
};

export type LibreReaderBaseOptions = {
	storage?: LibreReaderStorageOptions;
	context?: LibreReaderContextOptions;
	plugins?: Plugin[];
	dependencies?: Partial<ILibreReaderDependencies>;
};

export type LibreReaderParserOptions = {
	parser?: LibreReaderParser;
};

export type LibreReaderNodesOptions = {
	nodes?: LibreReaderNode[];
};

export type LibreReaderOptions = LibreReaderBaseOptions & (LibreReaderParserOptions | LibreReaderNodesOptions);

export type LibreReaderDisposeOptions = {
	storage?: LibreReaderStorageDisposeOptions;
};

export class LibreReader {
	#dependencies: ILibreReaderDependencies;
	#providers: LibreReaderProviders;
	#options: LibreReaderOptions | undefined;

	play: ReturnType<typeof playFactory>;
	pause: ReturnType<typeof pauseFactory>;
	togglePlay: ReturnType<typeof togglePlayFactory>;
	goToStart: ReturnType<typeof goToStartFactory>;
	goToEnd: ReturnType<typeof goToEndFactory>;
	goBackward: ReturnType<typeof goBackwardFactory>;
	goForward: ReturnType<typeof goForwardFactory>;

	get events(): ILibreReaderEvents {
		return this.#dependencies.events;
	}

	get storage(): ILibreReaderStorage {
		return this.#dependencies.storage;
	}

	get settings(): ILibreReaderSettings {
		return this.#dependencies.settings;
	}

	get context(): ILibreReaderContext {
		return this.#dependencies.context;
	}

	get providers(): LibreReaderProviders {
		return Object.freeze(this.#providers);
	}

	constructor(options?: LibreReaderOptions) {
		setContext('reader', this);

		this.#dependencies = this.#initializeDependencies(options);
		this.#providers = this.#initializeProviders();
		this.#options = options;

		const parser = (options as LibreReaderParserOptions)?.parser;
		const nodes = (options as LibreReaderNodesOptions)?.nodes;
		if (parser) {
			new LibreReaderParserLoader(parser).load(this);
		} else if (nodes) {
			new LibreReaderNodesLoader(nodes).load(this);
		}

		this.#initializePlugins().catch(console.error);

		setupPersistenceForContextState(this);
		setupPersistenceForSettings(this);

		this.play = playFactory(this).bind(this);
		this.pause = pauseFactory(this).bind(this);
		this.togglePlay = togglePlayFactory(this).bind(this);
		this.goToStart = goToStartFactory(this).bind(this);
		this.goToEnd = goToEndFactory(this).bind(this);
		this.goBackward = goBackwardFactory(this).bind(this);
		this.goForward = goForwardFactory(this).bind(this);
	}

	loadParser(parser: LibreReaderParser) {
		this.context.reset();
		new LibreReaderParserLoader(parser).load(this);
	}

	loadNodes(nodes: LibreReaderNode[]) {
		this.context.reset();
		new LibreReaderNodesLoader(nodes).load(this);
	}

	async dispose(options?: LibreReaderDisposeOptions) {
		await this.storage.dispose(options?.storage);
		this.events.dispose();
		this.context.dispose();
		this.providers.plugins.dispose();
	}

	#initializeDependencies(options?: LibreReaderOptions): ILibreReaderDependencies {
		const events = options?.dependencies?.events ?? new LibreReaderEvents();
		const storage = options?.dependencies?.storage ?? new LibreReaderStorage(options?.storage);
		const settings = options?.dependencies?.settings ?? new LibreReaderSettings(events);
		const context = options?.dependencies?.context ?? new LibreReaderContext(storage, settings, options?.context);

		return { events, storage, settings, context };
	}

	#initializeProviders(): LibreReaderProviders {
		return {
			timerMutations: new LibreReaderTimerMutationsProvider(),
			displayMutations: new LibreReaderDisplayMutationsProvider(),
			controls: new LibreReaderControlsProvider(),
			keyBindings: new LibreReaderKeyBindingsProvider(),
			plugins: new LibreReaderPluginsProvider(),
		};
	}

	async #initializePlugins() {
		for (const plugin of this.#options?.plugins ?? []) {
			await this.providers.plugins.install(plugin);
		}
	}
}

export function createReader(options?: LibreReaderOptions) {
	const reader = new LibreReader(options);
	return reader;
}
