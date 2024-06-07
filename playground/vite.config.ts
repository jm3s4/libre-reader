import { defineConfig } from 'vite';
import { alias } from '../alias.ts';

export default defineConfig({
	base: '/playground/',
	resolve: {
		alias,
	},
});
