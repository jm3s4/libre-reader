import type { Theme } from 'unocss/preset-uno';

export type ShadcnTokens = {
	border: string;
	input: string;
	ring: string;
	background: string;
	foreground: string;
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
	primaryForeground: string;
	secondary: string;
	secondaryForeground: string;
	destructive: string;
	destructiveForeground: string;
	muted: string;
	mutedForeground: string;
	accent: string;
	accentForeground: string;
	popover: string;
	popoverForeground: string;
	card: string;
	cardForeground: string;
	borderRadius: {
		sm: string;
		md: string;
		lg: string;
	};
};

export function shadcn(tokens: ShadcnTokens): Theme {
	return {
		colors: {
			border: tokens.border,
			input: tokens.input,
			ring: tokens.ring,
			background: tokens.background,
			foreground: tokens.foreground,
			primary: {
				50: tokens.primary.c50,
				100: tokens.primary.c100,
				200: tokens.primary.c200,
				300: tokens.primary.c300,
				400: tokens.primary.c400,
				500: tokens.primary.c500,
				600: tokens.primary.c600,
				700: tokens.primary.c700,
				800: tokens.primary.c800,
				900: tokens.primary.c900,
				950: tokens.primary.c950,
				DEFAULT: tokens.primary.c100,
				foreground: tokens.primaryForeground,
			},
			secondary: {
				DEFAULT: tokens.secondary,
				foreground: tokens.secondaryForeground,
			},
			destructive: {
				DEFAULT: tokens.destructive,
				foreground: tokens.destructiveForeground,
			},
			muted: {
				DEFAULT: tokens.muted,
				foreground: tokens.mutedForeground,
			},
			accent: {
				DEFAULT: tokens.accent,
				foreground: tokens.accentForeground,
			},
			popover: {
				DEFAULT: tokens.popover,
				foreground: tokens.popoverForeground,
			},
			card: {
				DEFAULT: tokens.card,
				foreground: tokens.cardForeground,
			},
		},
		borderRadius: {
			sm: tokens.borderRadius.sm,
			md: tokens.borderRadius.md,
			lg: tokens.borderRadius.lg,
		},
	};
}
