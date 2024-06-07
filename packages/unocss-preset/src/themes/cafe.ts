import type { Theme } from 'unocss/preset-uno';
import { type ShadcnTokens, shadcn } from '../shadcn';

export const tokens = {
	background: '#130d06',
	foreground: '#e7e6e4',
	card: '#000000',
	cardForeground: '#e7e6e4',
	popover: '#130d06',
	popoverForeground: '#e7e6e4',
	primary: {
		c50: '#fef2e7',
		c100: '#fcdbbb',
		c200: '#fac48f',
		c300: '#f9ad62',
		c400: '#f79636',
		c500: '#f5800a',
		c600: '#c96908',
		c700: '#9d5206',
		c800: '#703b05',
		c900: '#442403',
		c950: '#180d01',
	},
	primaryForeground: '#181614',
	secondary: '#211a12',
	secondaryForeground: '#ffffff',
	muted: '#321b1e',
	mutedForeground: '#9e9994',
	accent: '#321b1e',
	accentForeground: '#9e9994',
	destructive: '#8b0e0e',
	destructiveForeground: '#e7e6e4',
	border: '#3c2e20',
	input: '#3c2e20',
	ring: '#ff8739',
	borderRadius: {
		lg: 'var(--radius)',
		md: 'calc(var(--radius) - 2px)',
		sm: 'calc(var(--radius) - 4px)',
	},
} as const satisfies ShadcnTokens;

export function cafe(): Theme {
	return {
		...shadcn(tokens),
	};
}
