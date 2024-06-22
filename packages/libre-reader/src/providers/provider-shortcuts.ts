import type { LibreReader } from '../index.ts';

export type Shortcut = {
	key: string;
	name: string;
	runFn: (reader: LibreReader) => void;
};

export type ProviderShortcutsOptions = {
	mouse: {
		isScrollGesturesEnabled?: boolean;
		isScrollInverted?: boolean;
	};
};

export interface ProviderShortcuts {
	options: ProviderShortcutsOptions;
	shortcuts: Shortcut[];
	updateOptions(options: Partial<ProviderShortcutsOptions>): void;
	isShortcutBound(key: string): boolean;
	addShortcut(shortcut: Shortcut, options?: { overwrite?: boolean }): void;
	removeShortcut(key: string): void;
	invertScroll(): void;
}
