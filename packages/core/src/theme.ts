export type LibreReaderThemeTokens = {
	colors: {
		primary: {
			c50: string;
			c100: string;
			c200: string;
			c300: string;
			c400: string;
			c500: string;
			c600: string;
			c700: string;
			c800: string;
			c900: string;
			c950: string;
		};
		background: string;
		foreground: string;
		border: string;
	};
	'border-radius': string;
};

export type LibreReaderThemeSetupFn = () => LibreReaderThemeTokens;

export type LibreReaderTheme = {
	name: string;
	tokens: LibreReaderThemeTokens;
};

export function defineTheme(name: string, setupFn: LibreReaderThemeSetupFn): () => LibreReaderTheme {
	return () => ({
		name,
		tokens: setupFn(),
	});
}

export class LibreReaderThemeManager {
	#themes: Map<string, LibreReaderTheme> = new Map();

	get(name: string): LibreReaderTheme | undefined {
		return this.#themes.get(name);
	}

	load(theme: LibreReaderTheme) {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader themes can only be loaded in browser environments. Make sure your components are mounted before registering any themes.',
			);
		}

		if (this.#themes.has(theme.name)) {
			throw new Error(`Theme ${theme.name} is already loaded.`);
		}

		this.#themes.set(theme.name, theme);
	}

	unload(name: string) {
		this.#themes.delete(name);
	}

	set(name: string) {
		if (typeof window === 'undefined') {
			throw new Error(
				'LibreReader themes can only be set in browser environments. Make sure your components are mounted before setting any themes.',
			);
		}

		const theme = this.#themes.get(name);
		if (!theme) {
			throw new Error(`Theme ${name} is not loaded.`);
		}

		document.documentElement.setAttribute('data-theme', theme.name);

		this.#setThemeTokens(theme.tokens);
	}

	dispose() {
		this.#themes.clear();
	}

	#setThemeTokens(theme: LibreReaderThemeTokens | Record<string, unknown>, prefix = '--libre-reader-theme-') {
		const entries = Object.entries(theme);

		for (const [key, value] of entries) {
			if (typeof value === 'object') {
				this.#setThemeTokens(value as LibreReaderThemeTokens, `${prefix}${key}-`);
			} else {
				document.documentElement.style.setProperty(`${prefix}${key}`, value as string);
			}
		}
	}
}
