import type { ILibreReaderContext } from './context.ts';
import type { ILibreReaderHooks } from './hooks.ts';
import type { ILibreReaderTimerMutations } from './mutations-timer.ts';
import { goBackwardFactory } from './navigation/go-backward.ts';
import { goForwardFactory } from './navigation/go-forward.ts';
import { goToEndFactory } from './navigation/go-to-end.ts';
import { goToStartFactory } from './navigation/go-to-start.ts';
import { pauseFactory } from './navigation/pause.ts';
import { type PlayOptions, playFactory } from './navigation/play.ts';
import { togglePlayFactory } from './navigation/toggle-play.ts';
import type { LibreReaderNode } from './node.ts';
import type { ILibreReaderSettings } from './settings.ts';

export interface ILibreReaderNavigation {
	play: (options?: PlayOptions) => Promise<boolean>;
	pause: () => Promise<void>;
	togglePlay: () => void;
	goToStart: () => Promise<void>;
	goToEnd: () => Promise<void>;
	goBackward: () => Promise<LibreReaderNode | undefined>;
	goForward: () => Promise<LibreReaderNode | undefined>;
	// goToPreviousPage(): void;
	// goToNextPage(): void;
	// goToPreviousChapter(): void;
	// goToNextChapter(): void;
}

export interface ILibreReaderNavigationDependencies {
	hooks: ILibreReaderHooks;
	settings: ILibreReaderSettings;
	context: ILibreReaderContext;
	timerMutations: ILibreReaderTimerMutations;
}

class LibreReaderNavigationFactory implements ILibreReaderNavigation {
	play: ReturnType<typeof playFactory>;
	pause: ReturnType<typeof pauseFactory>;
	togglePlay: ReturnType<typeof togglePlayFactory>;
	goToStart: ReturnType<typeof goToStartFactory>;
	goToEnd: ReturnType<typeof goToEndFactory>;
	goBackward: ReturnType<typeof goBackwardFactory>;
	goForward: ReturnType<typeof goForwardFactory>;

	constructor(dependencies: ILibreReaderNavigationDependencies) {
		this.play = playFactory(dependencies).bind(this);
		this.pause = pauseFactory(dependencies).bind(this);
		this.togglePlay = togglePlayFactory(dependencies).bind(this);
		this.goToStart = goToStartFactory(dependencies).bind(this);
		this.goToEnd = goToEndFactory(dependencies).bind(this);
		this.goBackward = goBackwardFactory(dependencies).bind(this);
		this.goForward = goForwardFactory(dependencies).bind(this);
	}
}

export function createNavigationFactory(dependencies: ILibreReaderNavigationDependencies) {
	return (): ILibreReaderNavigation => {
		return new LibreReaderNavigationFactory(dependencies);
	};
}
