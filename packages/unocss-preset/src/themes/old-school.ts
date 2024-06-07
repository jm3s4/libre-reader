import type { Theme } from 'unocss/preset-uno';
import { type ShadcnTokens, shadcn } from '../shadcn';

export const tokens = {
	background: '#061306',
	foreground: '#e4e7e4',
	card: '#000000',
	cardForeground: '#e4e7e4',
	popover: '#130d06',
	popoverForeground: '#e4e7e4',
	primary: {
		c50: '#e8ffe8',
		c100: '#b9ffb9',
		c200: '#8bff8b',
		c300: '#5dff5d',
		c400: '#2eff2e',
		c500: '#00ff00',
		c600: '#00d100',
		c700: '#00a200',
		c800: '#007400',
		c900: '#004600',
		c950: '#001700',
	},
	primaryForeground: '#141714',
	secondary: '#122112',
	secondaryForeground: '#ffffff',
	muted: '#29321b',
	mutedForeground: '#949e94',
	accent: '#29321b',
	accentForeground: '#e4e7e4',
	destructive: '#bf4040',
	destructiveForeground: '#ffffff',
	border: '#203c20',
	input: '#203c20',
	ring: '#00ff00',
	borderRadius: {
		lg: 'var(--radius)',
		md: 'calc(var(--radius) - 2px)',
		sm: 'calc(var(--radius) - 4px)',
	},
} as const satisfies ShadcnTokens;

export function oldSchool(): Theme {
	return {
		...shadcn(tokens),
	};
}
