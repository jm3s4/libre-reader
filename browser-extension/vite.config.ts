import { sveltekit } from '@sveltejs/kit/vite';
import unocss from 'unocss/vite';
import { defineConfig } from 'vite';
import { alias } from '../vite-alias.js';

export default defineConfig({
	resolve: {
		alias,
	},
	plugins: [unocss(), sveltekit()],
});
