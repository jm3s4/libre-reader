import type { LibreReader } from '../index.ts';

export type KeyboardShortcut = {
	key: string;
	name: string;
	runFn: (reader: LibreReader) => void;
};

export type ShortcutsProviderOptions = {
	mouse: {
		isScrollGesturesEnabled?: boolean;
		isScrollInverted?: boolean;
	};
};

export interface ShortcutsProvider {
	options: ShortcutsProviderOptions;
	keyboardShortcuts: KeyboardShortcut[];
	updateOptions(options: Partial<ShortcutsProviderOptions>): void;
	isShortcutBound(key: string): boolean;
	addKeyboardShortcut(shortcut: KeyboardShortcut, options?: { overwrite?: boolean }): void;
	removeKeyboardShortcut(key: string): void;
	invertScroll(): void;
}
