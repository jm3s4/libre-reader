import type { createReader } from './factory.ts';

export * from './constants.ts';
export * from './node.ts';
export * from './parser.ts';
export * from './plugin.ts';
export * from './theme.ts';
export * from './tokenizer.ts';

export * from './providers/controls.ts';
export * from './providers/display-mutations.ts';
export * from './providers/keyboard-shortcuts.ts';
export * from './providers/parameters.ts';
export * from './providers/timer-mutations.ts';

export * from './accessors/chunks.ts';
export * from './accessors/current-node.ts';
export * from './accessors/current-value.ts';
export * from './accessors/first-node.ts';
export * from './accessors/last-node.ts';
export * from './accessors/progress.ts';
export * from './accessors/reading-time.ts';
export * from './accessors/remaining-nodes.ts';

export { createReader } from './factory.ts';
export type { LibreReaderNodesOptions, LibreReaderOptions, LibreReaderParserOptions } from './reader.ts';
export type LibreReader = ReturnType<typeof createReader>;
