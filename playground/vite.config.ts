import UnoCSS from 'unocss/vite';
import { defineConfig } from 'vite';
import { alias } from '../vite-alias.ts';

export default defineConfig({
	base: '/playground/',
	resolve: {
		alias,
	},
	plugins: [UnoCSS()],
});
