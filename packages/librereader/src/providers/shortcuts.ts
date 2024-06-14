import type { ILibreReader } from '../index.ts';

export type KeyboardShortcut = {
	key: string;
	name: string;
	runFn: (reader: ILibreReader) => void;
};

export type ShortcutsProviderOptions = {
	mouse: {
		isScrollGesturesEnabled?: boolean;
		isScrollInverted?: boolean;
	};
};

export interface IShortcutsProvider {
	options: ShortcutsProviderOptions;
	keyboardShortcuts: KeyboardShortcut[];
	updateOptions(options: Partial<ShortcutsProviderOptions>): void;
	isShortcutBound(key: string): boolean;
	addKeyboardShortcut(shortcut: KeyboardShortcut, options?: { overwrite?: boolean }): void;
	removeKeyboardShortcut(key: string): void;
	invertScroll(): void;
}
