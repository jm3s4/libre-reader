import type { LibreReaderEventManager } from './event.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderPluginManager } from './plugin.ts';
import type { LibreReaderProviders } from './providers/index.ts';

export type LibreReaderOptions = {
	wordsPerMinute: number;
	wordsPerCycle: number;
	spawnCheckpointAt: number;
};

export interface LibreReader {
	eventManager: LibreReaderEventManager;
	pluginManager: LibreReaderPluginManager;
	providers: LibreReaderProviders;
	options: LibreReaderOptions;
	currentNode: LibreReaderNode | undefined;
	firstNode: LibreReaderNode | undefined;
	lastNode: LibreReaderNode | undefined;
	currentValue: string;
	isPlaying: boolean;
	isFinished: boolean;
	isRepeating: boolean;
	play(): Promise<void>;
	pause(): void;
	reset(): void;
	goToStart(): void;
	goToEnd(): void;
	goBack({ isAutomatic }?: { isAutomatic: boolean }): void;
	goForward({ isAutomatic }?: { isAutomatic: boolean }): void;
	togglePlay(): void;
	toggleRepeat(): void;
}
