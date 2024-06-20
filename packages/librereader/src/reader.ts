import type { LibreReaderEventManager } from './event.ts';
import type { LibreReaderNode } from './node.ts';
import type { LibreReaderPluginManager } from './plugin.ts';
import type { LibreReaderProviders } from './providers/index.ts';

export type AdjacentNodeChunks = {
	precedingNodes: LibreReaderNode[];
	followingNodes: LibreReaderNode[];
};

export type AdjacentNodeChunksOptions = {
	precedingNodeSize?: number;
	followingNodeSize?: number;
};

export const defaultAdjacentNodeChunkOptions = (): AdjacentNodeChunksOptions => ({
	precedingNodeSize: 10,
	followingNodeSize: 10,
});

export interface LibreReader {
	eventManager: LibreReaderEventManager;
	pluginManager: LibreReaderPluginManager;
	providers: LibreReaderProviders;
	wpm: number;
	wpc: number;
	nodesList: Map<number, LibreReaderNode>;
	checkpoint: number;
	currentNode: LibreReaderNode | undefined;
	firstNode: LibreReaderNode | undefined;
	lastNode: LibreReaderNode | undefined;
	currentValue: string;
	isPlaying: boolean;
	isFinished: boolean;
	isRepeating: boolean;

	// behavior
	play(): Promise<void>;
	pause(): void;
	reset(): void;
	goToStart({ shouldPause }?: { shouldPause: boolean }): void;
	goToEnd({ shouldPause }?: { shouldPause: boolean }): void;
	goBack({ shouldPause }?: { shouldPause: boolean }): void;
	goForward({ shouldPause }?: { shouldPause: boolean }): void;
	togglePlay(): void;
	toggleRepeat(): void;

	// utils
	generateNodeChunks(checkpoint: number): LibreReaderNode[];
	generateAdjacentNodeChunks(checkpoint: number, options?: AdjacentNodeChunksOptions): AdjacentNodeChunks;

	// misc
	dispose(): void;
}
